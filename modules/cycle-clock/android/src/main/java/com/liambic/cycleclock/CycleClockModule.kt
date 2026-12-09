package com.liambic.cycleclock

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.common.annotations.FrameworkAPI
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.TimeZone

class CycleClockModule : Module() {
  companion object {
    init { System.loadLibrary("trifelle_clock") }
  }

  private var lastZone: String? = null
  private external fun resetTimezoneCache(pointer: Long): Boolean

  @OptIn(FrameworkAPI::class)
  override fun definition() = ModuleDefinition {
    Name("CycleClock")
    // Expo Function executes on the calling JS thread. AsyncFunction would be unsafe.
    Function("refresh") {
      val zone = TimeZone.getDefault().id
      if (zone != lastZone) {
        val context = appContext.reactContext as? ReactApplicationContext
        val holder = checkNotNull(context?.javaScriptContextHolder) {
          "The device clock could not refresh. Restart the app."
        }
        synchronized(holder) {
          check(resetTimezoneCache(holder.get())) { "The device clock could not refresh. Restart the app." }
        }
        lastZone = zone
      }
    }
  }
}
