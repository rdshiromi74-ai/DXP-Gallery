package com.ashenfernando.dxp;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DXPMediaPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
