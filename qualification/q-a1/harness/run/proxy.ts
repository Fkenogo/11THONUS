// Loopback fault proxy on 55437. Speaks just enough of the PostgreSQL protocol to find the real COMMIT.
import net from "node:net";

export type Armed =
  | { mode: "hold"; reached: (s: Session) => void }
  | { mode: "dropAck"; reached: (s: Session) => void }
  | { mode: "observe"; reached: (s: Session) => void };
export type Session = {
  forwardHeld(): void;
  destroyBoth(): void;
  destroyUpstream(): void;
  serverSaid: string[];
};

export class FaultProxy {
  private armed: Armed | null = null;
  private sockets = new Set<net.Socket>();
  private server: net.Server;
  constructor(private targetPort: number) {
    this.server = net.createServer((client) => this.accept(client));
  }
  listen() {
    return new Promise<void>((r) => this.server.listen(55437, "127.0.0.1", r));
  }
  close() {
    for (const s of this.sockets) s.destroy();
    return new Promise<void>((r) => this.server.close(() => r()));
  }
  arm(a: Armed | null) {
    this.armed = a;
  }

  private accept(client: net.Socket) {
    const up = net.connect(this.targetPort, "127.0.0.1");
    this.sockets.add(client).add(up);
    let cbuf = Buffer.alloc(0),
      sbuf = Buffer.alloc(0),
      started = false;
    let held: Buffer | null = null,
      dropping: Armed | null = null;
    const session: Session = {
      serverSaid: [],
      forwardHeld: () => {
        if (held) {
          up.write(held);
          held = null;
        }
      },
      destroyBoth: () => {
        client.destroy();
        up.destroy();
      },
      destroyUpstream: () => up.destroy(),
    };
    client.on("data", (d) => {
      cbuf = Buffer.concat([cbuf, d]);
      for (;;) {
        const head = started ? 1 : 0;
        if (cbuf.length < head + 4) return;
        const len = cbuf.readInt32BE(head) + head;
        if (cbuf.length < len) return;
        const msg = cbuf.subarray(0, len);
        cbuf = cbuf.subarray(len);
        if (!started) {
          started = true;
          up.write(msg);
          continue;
        }
        const isCommit = msg[0] === 0x51 && msg.subarray(5, len - 1).toString() === "COMMIT";
        const a = this.armed;
        if (isCommit && a) {
          this.armed = null;
          if (a.mode === "hold") {
            held = Buffer.from(msg);
            a.reached(session);
            continue;
          }
          if (a.mode === "dropAck") {
            dropping = a;
            up.write(msg);
            continue;
          }
          up.write(msg);
          a.reached(session);
          continue;
        }
        up.write(msg);
      }
    });
    up.on("data", (d) => {
      sbuf = Buffer.concat([sbuf, d]);
      while (sbuf.length >= 5) {
        const len = sbuf.readInt32BE(1) + 1;
        if (sbuf.length < len) return;
        const msg = sbuf.subarray(0, len);
        sbuf = sbuf.subarray(len);
        if (dropping) {
          // Withhold the server's answer to COMMIT; once CommandComplete "COMMIT" is seen, cut the client.
          if (msg[0] === 0x43 && msg.subarray(5, len - 1).toString() === "COMMIT") {
            session.serverSaid.push("CommandComplete COMMIT");
            const a = dropping;
            dropping = null;
            client.destroy();
            up.end();
            a.reached(session);
          }
          continue;
        }
        if (!client.destroyed) client.write(msg);
      }
    });
    client.on("error", () => {});
    up.on("error", () => {});
    client.on("close", () => {
      this.sockets.delete(client);
      if (!held) up.end();
    });
    up.on("close", () => {
      this.sockets.delete(up);
      client.destroy();
    });
  }
}
