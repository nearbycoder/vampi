package dev.vampi.app;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import android.util.Log;
import java.io.File;
import java.io.FileOutputStream;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** What is secret, in files only this app's key in the Android Keystore opens. One thread writes or reads at a time. */
final class Secrets {
    private static final String TAG = "Vampi", KEY = "vampi-environments";
    private static File folder;

    private Secrets() {}

    static void in(Context app) {
        folder = app.getFilesDir();
        // What Vampi kept before the pages: its tokens are of no use to this one.
        File old = new File(folder, "environments");
        if (old.exists() && !old.delete()) Log.w(TAG, "an old file is still there");
    }

    private static AtomicFile file(String name) { return new AtomicFile(new File(folder, name + ".sealed")); }

    static synchronized byte[] load(String name) {
        AtomicFile file = file(name);
        if (!file.getBaseFile().exists()) return new byte[0];
        try {
            byte[] sealed = file.readFully();
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, sealed, 0, 12));
            return cipher.doFinal(sealed, 12, sealed.length - 12);
        } catch (Exception e) {
            Log.e(TAG, "what was kept could not be read", e);
            return new byte[0];
        }
    }

    static synchronized void save(String name, byte[] text) {
        AtomicFile file = file(name);
        if (text.length == 0) {
            file.delete();
            return;
        }
        FileOutputStream out = null;
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key());
            byte[] sealed = cipher.doFinal(text);
            out = file.startWrite();
            out.write(cipher.getIV());
            out.write(sealed);
            file.finishWrite(out);
        } catch (Exception e) {
            // Tokens are never written unsealed, so a phone without a working Keystore pairs again.
            Log.e(TAG, "something could not be kept", e);
            if (out != null) file.failWrite(out);
        }
    }

    private static SecretKey key() throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        SecretKey known = (SecretKey) store.getKey(KEY, null);
        if (known != null) return known;
        KeyGenerator made = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        made.init(new KeyGenParameterSpec.Builder(KEY, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return made.generateKey();
    }
}
