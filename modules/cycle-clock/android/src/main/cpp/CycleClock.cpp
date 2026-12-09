#include <jni.h>
#include <jsi/jsi.h>
#include <jsi/hermes-interfaces.h>

extern "C" JNIEXPORT jboolean JNICALL
Java_com_liambic_cycleclock_CycleClockModule_resetTimezoneCache(
    JNIEnv*, jobject, jlong pointer) {
  if (pointer == 0) return JNI_FALSE;
  auto* runtime = reinterpret_cast<facebook::jsi::Runtime*>(pointer);
  // Called synchronously from Expo's JS function, on the owning runtime thread.
  // Never retain the runtime pointer or invoke it from a broadcast/UI thread.
  if (auto* hermes = facebook::jsi::castInterface<facebook::hermes::IHermes>(runtime)) {
    hermes->resetTimezoneCache();
  }
  return JNI_TRUE; // Other engines do not have Hermes's offset cache.
}
