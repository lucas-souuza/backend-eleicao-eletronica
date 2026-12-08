package br.unirio.eleicaoeletronica;

import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int REQUEST_LOCAL_NETWORK_PERMISSION = 37;
    private static final String ACCESS_LOCAL_NETWORK_PERMISSION =
            "android.permission.ACCESS_LOCAL_NETWORK";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (Build.VERSION.SDK_INT >= 37
                && checkSelfPermission(ACCESS_LOCAL_NETWORK_PERMISSION)
                        != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(
                    new String[] { ACCESS_LOCAL_NETWORK_PERMISSION },
                    REQUEST_LOCAL_NETWORK_PERMISSION);
        }
    }

    @Override
    public void onRequestPermissionsResult(
            int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);

        if (requestCode == REQUEST_LOCAL_NETWORK_PERMISSION
                && grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED
                && getBridge() != null
                && getBridge().getWebView() != null) {
            getBridge().getWebView().reload();
        }
    }
}
