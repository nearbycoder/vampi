package dev.vampi.app.test;

import java.io.BufferedInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** The four routes a client uses, on loopback, remembering everything it was asked. */
final class FakeServer {
    static final int PORT = 18970;
    static final String TOKEN = "test-token-0123456789";

    private final String id;
    private final List<String> seen = new ArrayList<>();
    private final ServerSocket door = new ServerSocket();
    private OutputStream live;
    volatile String screen;
    /** Answers every action with an error. */
    volatile boolean refuses;

    FakeServer(String id, String screen) throws IOException {
        this.id = id;
        this.screen = screen;
        door.setReuseAddress(true);
        door.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), PORT));
        thread(() -> {
            while (true) {
                Socket socket = door.accept();
                thread(() -> serve(socket));
            }
        });
    }

    private interface Work { void run() throws IOException; }

    private static void thread(Work work) {
        Thread t = new Thread(() -> {
            try {
                work.run();
            } catch (IOException e) {
                // The other side hung up.
            }
        });
        t.setDaemon(true);
        t.start();
    }

    private void note(String what) {
        synchronized (seen) {
            seen.add(what);
            seen.notifyAll();
        }
    }

    /** Waits for a request that has every part, from entry `after` on. Returns its place, or -1. */
    int await(int after, long ms, String... parts) throws InterruptedException {
        long end = System.currentTimeMillis() + ms;
        synchronized (seen) {
            while (true) {
                next:
                for (int i = after; i < seen.size(); i++) {
                    for (String part : parts) if (!seen.get(i).contains(part)) continue next;
                    return i;
                }
                long left = end - System.currentTimeMillis();
                if (left <= 0) return -1;
                seen.wait(left);
            }
        }
    }

    int count() { synchronized (seen) { return seen.size(); } }

    String all() { synchronized (seen) { return String.join("\n", seen); } }

    void push(String event, String data) throws IOException {
        synchronized (this) {
            if (live == null) return;
            live.write(("event: " + event + "\ndata: " + data + "\n\n").getBytes(StandardCharsets.UTF_8));
            live.flush();
        }
    }

    private static String line(InputStream in) throws IOException {
        StringBuilder b = new StringBuilder();
        for (int c; (c = in.read()) != '\n'; ) {
            if (c < 0) throw new IOException("closed");
            if (c != '\r') b.append((char) c);
        }
        return b.toString();
    }

    private void serve(Socket socket) throws IOException {
        InputStream in = new BufferedInputStream(socket.getInputStream());
        OutputStream out = socket.getOutputStream();
        String request = line(in), auth = "";
        int length = 0;
        for (String h; !(h = line(in)).isEmpty(); ) {
            String low = h.toLowerCase();
            if (low.startsWith("content-length:")) length = Integer.parseInt(h.substring(15).trim());
            if (low.startsWith("authorization:")) auth = h.substring(14).trim();
        }
        byte[] body = new byte[length];
        for (int n = 0; n < length; ) {
            int got = in.read(body, n, length - n);
            if (got < 0) return;
            n += got;
        }
        note(request + " | " + auth + " | " + new String(body, StandardCharsets.UTF_8));
        String path = request.split(" ")[1];
        if (path.startsWith("/api/live")) {
            head(out, "200 OK", "text/event-stream", -1);
            synchronized (this) { live = out; }
            push("screen", screen);
            while (in.read() >= 0) { }
            note("live closed");
            return;
        }
        String answer = path.equals("/api/environment")
                ? "{\"id\":\"" + id + "\",\"name\":\"Crypt\",\"version\":\"0\",\"protocol\":1}"
                : path.equals("/api/pair")
                ? "{\"token\":\"" + TOKEN + "\",\"environment\":{\"id\":\"" + id + "\",\"name\":\"Crypt\"}}"
                : refuses ? "{\"error\":\"Not now\"}" : "{}";
        byte[] bytes = answer.getBytes(StandardCharsets.UTF_8);
        head(out, refuses && path.equals("/api/act") ? "400 Bad Request" : "200 OK", "application/json", bytes.length);
        out.write(bytes);
        out.flush();
        socket.close();
    }

    private static void head(OutputStream out, String status, String type, int length) throws IOException {
        out.write(("HTTP/1.1 " + status + "\r\nContent-Type: " + type + "\r\nConnection: close\r\n"
                + (length >= 0 ? "Content-Length: " + length + "\r\n" : "") + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.flush();
    }
}
