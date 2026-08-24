package com.youbuddy.english;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;

/**
 * 原生语音桥：在 Capacitor 安卓 App 内提供
 *  - speak(text): 安卓原生 TextToSpeech 发音（发音结束后 resolve）
 *  - recognize(): 安卓原生 SpeechRecognizer 语音识别，返回 { heard }
 * 网页端 app.js 会自动优先使用本插件，否则降级为浏览器 Web Speech API。
 */
@CapacitorPlugin(name = "SpeechBridge")
public class SpeechBridgePlugin extends Plugin {
    private static final String TAG = "SpeechBridge";
    private static final int REQ_REC = 1001;

    private TextToSpeech tts;
    private SpeechRecognizer recognizer;
    private PluginCall currentCall;
    private static SpeechBridgePlugin instance;
    private static PluginCall pendingRecCall;

    @Override
    public void load() {
        instance = this;
    }

    @PluginMethod
    public void speak(PluginCall call) {
        final String text = call.getString("text", "");
        if (tts == null) {
            tts = new TextToSpeech(getContext(), status -> {
                if (status == TextToSpeech.SUCCESS) tts.setLanguage(Locale.ENGLISH);
            });
        }
        tts.setLanguage(Locale.ENGLISH);
        final PluginCall c = call;
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) {
                JSObject r = new JSObject();
                r.put("spoken", true);
                c.resolve(r);
            }
            @Override public void onError(String id, int err) {
                c.reject("tts_error_" + err);
            }
        });
        HashMap<String, String> params = new HashMap<>();
        params.put(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, "u1");
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, params);
    }

    @PluginMethod
    public void recognize(PluginCall call) {
        if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
            call.reject("speech_recognition_not_available");
            return;
        }
        if (getContext().checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            pendingRecCall = call;
            getActivity().requestPermissions(new String[]{ Manifest.permission.RECORD_AUDIO }, REQ_REC);
            return;
        }
        startRecognition(call);
    }

    /** 由 MainActivity 在权限回调里转发 */
    static void onPermissionResult(int requestCode, int[] grantResults) {
        if (requestCode != REQ_REC) return;
        PluginCall call = pendingRecCall;
        pendingRecCall = null;
        if (call == null) return;
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            if (instance != null) instance.startRecognition(call);
        } else {
            call.reject("microphone_permission_denied");
        }
    }

    private void startRecognition(PluginCall call) {
        if (recognizer == null) {
            recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
            recognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onResults(Bundle b) {
                    ArrayList<String> results =
                            b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    JSObject r = new JSObject();
                    r.put("heard", (results != null && !results.isEmpty()) ? results.get(0) : "");
                    resolveCurrent(r);
                }
                @Override public void onError(int err) {
                    if (currentCall == null) return;
                    if (err == SpeechRecognizer.ERROR_NO_MATCH
                            || err == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                        JSObject r = new JSObject();
                        r.put("heard", "");
                        resolveCurrent(r);
                    } else {
                        currentCall.reject("recognition_error_" + err);
                        currentCall = null;
                    }
                }
                @Override public void onReadyForSpeech(Bundle b) { }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float r) { }
                @Override public void onBufferReceived(byte[] b) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onPartialResults(Bundle b) { }
                @Override public void onEvent(int i, Bundle b) { }
            });
        }
        currentCall = call;
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        recognizer.startListening(intent);
    }

    private void resolveCurrent(JSObject r) {
        if (currentCall != null) {
            currentCall.resolve(r);
            currentCall = null;
        }
    }
}
