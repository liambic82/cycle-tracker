param([Parameter(Mandatory=$true)][ValidateSet('api26','16k')][string]$Profile)
$ErrorActionPreference = 'Stop'

# Temporary scheduling changes for the specifically named disposable emulator.
# No system-wide power settings, app data, or other processes are modified.
$taskAvd = if ($Profile -eq 'api26') { 'TrifelleCompatibilityAPI26' } else { 'TrifelleCompatibility16K35' }
$taskCandidates = @(Get-CimInstance Win32_Process | Where-Object {
    $_.Name -like 'qemu-system*' -and $_.CommandLine -match ('-avd ' + [regex]::Escape($taskAvd) + ' ')
})
if ($taskCandidates.Count -ne 1) { throw "Expected exactly one running disposable AVD: $taskAvd" }

if (!('TrifelleQaProcessQos' -as [type])) {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class TrifelleQaProcessQos {
    [StructLayout(LayoutKind.Sequential)]
    public struct State { public uint Version; public uint ControlMask; public uint StateMask; }
    [DllImport("kernel32.dll", SetLastError=true)]
    public static extern bool SetProcessInformation(IntPtr handle, int info, ref State state, uint size);
}
'@
}
$taskProcess = Get-Process -Id $taskCandidates[0].ProcessId
$taskQos = [TrifelleQaProcessQos+State]::new()
$taskQos.Version = 1
$taskQos.ControlMask = 1 # PROCESS_POWER_THROTTLING_EXECUTION_SPEED
$taskQos.StateMask = 0  # Explicit HighQoS instead of automatic background throttling.
if (![TrifelleQaProcessQos]::SetProcessInformation($taskProcess.Handle, 4, [ref]$taskQos, 12)) {
    throw "Cannot set emulator QoS: $([Runtime.InteropServices.Marshal]::GetLastWin32Error())"
}
$taskProcess.PriorityClass = 'AboveNormal'
Write-Output "Prepared $taskAvd (PID $($taskProcess.Id)); settings expire when this emulator exits."
