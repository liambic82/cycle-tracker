import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFOperator,
  PDFOperatorNames,
  type PDFPage,
} from 'pdf-lib';

export type ReportPdfRole = 'H1' | 'H2' | 'H3' | 'P';
export type ReportPdfArtifact = 'Header' | 'Footer' | 'Layout';

/** Logical order is independent of pagination; a wrapped paragraph owns all
 * of its marked-content references, including continuations on later pages. */
export function reportPdfTags(pdf: PDFDocument, roles: readonly ReportPdfRole[]) {
  const context = pdf.context;
  const root = context.obj({ Type: 'StructTreeRoot' });
  const rootRef = context.register(root);
  const document = context.obj({ Type: 'StructElem', S: 'Document', P: rootRef });
  const documentRef = context.register(document);
  const elements = roles.map((role) => {
    const kids = context.obj([]);
    const ref = context.register(
      context.obj({ Type: 'StructElem', S: role, P: documentRef, K: kids }),
    );
    return { ref, kids };
  });
  document.set(PDFName.of('K'), context.obj(elements.map(({ ref }) => ref)));
  root.set(PDFName.of('K'), context.obj([documentRef]));
  const parentNumbers = context.obj([]);
  root.set(PDFName.of('ParentTree'), context.register(context.obj({ Nums: parentNumbers })));
  pdf.catalog.set(PDFName.of('StructTreeRoot'), rootRef);
  pdf.catalog.set(PDFName.of('MarkInfo'), context.obj({ Marked: true }));
  pdf.catalog.set(
    PDFName.of('PageLabels'),
    context.register(context.obj({ Nums: [0, { S: 'D', St: 1 }] })),
  );

  let nextPageKey = 0;
  return {
    page(page: PDFPage) {
      const key = nextPageKey++;
      page.node.set(PDFName.of('StructParents'), PDFNumber.of(key));
      page.node.set(PDFName.of('Tabs'), PDFName.of('S'));
      const parents: PDFArray = context.obj([]);
      parentNumbers.push(PDFNumber.of(key));
      parentNumbers.push(context.register(parents));
      root.set(PDFName.of('ParentTreeNextKey'), PDFNumber.of(nextPageKey));
      return (tag: number | undefined, artifact: ReportPdfArtifact = 'Layout'): PDFOperator => {
        if (tag === undefined)
          return PDFOperator.of(PDFOperatorNames.BeginMarkedContentSequence, [
            PDFName.of('Artifact'),
            context
              .obj(
                artifact === 'Layout'
                  ? { Type: 'Layout' }
                  : { Type: 'Pagination', Subtype: artifact },
              )
              .toString(),
          ]);
        const element = elements[tag];
        if (!element) throw new Error('The PDF reading order could not be created.');
        const mcid = parents.size();
        parents.push(element.ref);
        element.kids.push(context.obj({ Type: 'MCR', Pg: page.ref, MCID: mcid }));
        // PDFOperator accepts serialized operands, not PDFDict. Only this
        // numeric identifier is serialized here; journal text is never syntax.
        return PDFOperator.of(PDFOperatorNames.BeginMarkedContentSequence, [
          PDFName.of(roles[tag]!),
          context.obj({ MCID: mcid }).toString(),
        ]);
      };
    },
  };
}

export const endReportPdfTag = () => PDFOperator.of(PDFOperatorNames.EndMarkedContent);
