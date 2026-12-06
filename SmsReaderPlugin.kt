package com.personalcfo.app

import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import android.provider.Telephony

@CapacitorPlugin(name = "SmsReader")
class SmsReaderPlugin : Plugin() {
  private val otpRegex = Regex("\\b(otp|one\\s*time\\s*password|verification\\s*code|cvv|mpin)\\b", RegexOption.IGNORE_CASE)

  @PluginMethod
  fun readRecentBankSms(call: PluginCall) {
    // Drops OTPs strictly in memory before returning structured alerts to JS
    val cursor = context.contentResolver.query(Telephony.Sms.Inbox.CONTENT_URI, arrayOf("address", "body", "date"), null, null, "date DESC LIMIT 100")
    val results = com.getcapacitor.JSArray()
    cursor?.use {
      while (it.moveToNext()) {
        val body = it.getString(1) ?: ""
        if (otpRegex.containsMatchIn(body)) continue
        val obj = com.getcapacitor.JSObject()
        obj.put("sender", it.getString(0))
        obj.put("body", body)
        obj.put("date", it.getLong(2))
        results.put(obj)
      }
    }
    val ret = com.getcapacitor.JSObject()
    ret.put("messages", results)
    call.resolve(ret)
  }
}
