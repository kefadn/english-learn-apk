package com.youbuddy.english;

import android.content.pm.PackageManager;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 注册本地原生语音桥插件
        registerPlugin(SpeechBridgePlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        SpeechBridgePlugin.onPermissionResult(requestCode, grantResults);
    }
}
