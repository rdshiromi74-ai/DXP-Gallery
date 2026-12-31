package com.ashenfernando.dxp;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "DXPMedia",
    permissions = {
        @Permission(alias = "images", strings = { Manifest.permission.READ_MEDIA_IMAGES }),
        @Permission(alias = "videos", strings = { Manifest.permission.READ_MEDIA_VIDEO }),
        @Permission(alias = "storage", strings = { Manifest.permission.READ_EXTERNAL_STORAGE })
    }
)
public class DXPMediaPlugin extends Plugin {

    private boolean hasMediaPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return getPermissionState("images") == PermissionState.GRANTED
                || getPermissionState("videos") == PermissionState.GRANTED;
        }
        return getPermissionState("storage") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void requestAndLoad(PluginCall call) {
        if (hasMediaPermission()) {
            loadAllMedia(call);
        } else {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                requestPermissionForAliases(new String[]{"images", "videos"}, call, "permCallback");
            } else {
                requestPermissionForAlias("storage", call, "permCallback");
            }
        }
    }

    @PermissionCallback
    private void permCallback(PluginCall call) {
        if (hasMediaPermission()) {
            loadAllMedia(call);
        } else {
            JSObject res = new JSObject();
            res.put("granted", false);
            res.put("items", new JSArray());
            call.resolve(res);
        }
    }

    private void loadAllMedia(PluginCall call) {
        int limit = call.getInt("limit", 180);
        JSArray items = new JSArray();
        ContentResolver resolver = getContext().getContentResolver();

        queryCollection(resolver, MediaStore.Images.Media.EXTERNAL_CONTENT_URI, "image", limit, items);
        queryCollection(resolver, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, "video", Math.max(40, limit / 2), items);

        JSObject res = new JSObject();
        res.put("granted", true);
        res.put("items", items);
        call.resolve(res);
    }

    private void queryCollection(ContentResolver resolver, Uri collection, String kind, int maxItems, JSArray out) {
        String[] projection = new String[]{
            MediaStore.MediaColumns._ID,
            MediaStore.MediaColumns.DISPLAY_NAME,
            MediaStore.MediaColumns.DATE_ADDED,
            MediaStore.MediaColumns.SIZE,
            MediaStore.MediaColumns.MIME_TYPE,
            MediaStore.MediaColumns.BUCKET_DISPLAY_NAME
        };
        String sortOrder = MediaStore.MediaColumns.DATE_ADDED + " DESC";
        try (Cursor cursor = resolver.query(collection, projection, null, null, sortOrder)) {
            if (cursor == null) return;
            int idCol = cursor.getColumnIndexOrThrow(MediaStore.MediaColumns._ID);
            int nameCol = cursor.getColumnIndexOrThrow(MediaStore.MediaColumns.DISPLAY_NAME);
            int dateCol = cursor.getColumnIndexOrThrow(MediaStore.MediaColumns.DATE_ADDED);
            int sizeCol = cursor.getColumnIndexOrThrow(MediaStore.MediaColumns.SIZE);
            int mimeCol = cursor.getColumnIndexOrThrow(MediaStore.MediaColumns.MIME_TYPE);
            int bucketCol = cursor.getColumnIndexOrThrow(MediaStore.MediaColumns.BUCKET_DISPLAY_NAME);

            int count = 0;
            while (cursor.moveToNext() && count < maxItems) {
                long id = cursor.getLong(idCol);
                String name = cursor.getString(nameCol);
                long dateSec = cursor.getLong(dateCol);
                long size = cursor.getLong(sizeCol);
                String mime = cursor.getString(mimeCol);
                String bucket = cursor.getString(bucketCol);

                Uri contentUri = ContentUris.withAppendedId(collection, id);
                JSObject obj = new JSObject();
                obj.put("id", "device-" + kind + "-" + id);
                obj.put("name", name != null ? name.replaceFirst("[.][^.]+$", "") : "Media " + id);
                obj.put("type", kind);
                obj.put("mimeType", mime != null ? mime : (kind.equals("video") ? "video/mp4" : "image/jpeg"));
                obj.put("contentUri", contentUri.toString());
                obj.put("createdAtMs", dateSec > 0 ? dateSec * 1000L : System.currentTimeMillis());
                obj.put("size", size);
                obj.put("album", bucket != null && !bucket.isEmpty() ? bucket : (kind.equals("video") ? "Videos" : "Camera"));
                out.put(obj);
                count++;
            }
        } catch (Exception ignored) {
        }
    }
}
