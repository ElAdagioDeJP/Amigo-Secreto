import { ImageResponse } from "next/og";

export const alt =
  "Amigo Secreto. El amigo secreto que ni tú puedes espiar.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#F7F3EA",
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 690,
            paddingRight: 40,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: "#1F4D3A",
              }}
            />
            <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: "#1E2B24" }}>
              Amigo Secreto
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                padding: "8px 16px",
                borderRadius: 999,
                backgroundColor: "#EFE0BC",
                color: "#5A4318",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              Sorteo cifrado de punta a punta
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 64,
                lineHeight: 1.06,
                fontWeight: 800,
                letterSpacing: -2,
                color: "#1E2B24",
              }}
            >
              El amigo secreto que ni tú puedes espiar.
            </div>
          </div>

          <div style={{ display: "flex", fontSize: 22, color: "#5C6B62" }}>
            Nadie ve el mapa completo, ni quien organiza.
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRadius: 28,
            backgroundColor: "#1F4D3A",
            padding: 36,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                display: "flex",
                fontSize: 18,
                letterSpacing: 5,
                fontWeight: 700,
                color: "#D9A441",
              }}
            >
              TOP SECRET
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 700,
                lineHeight: 1.2,
                color: "#F7F3EA",
              }}
            >
              Cada papel se cifra por separado.
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 62,
                  height: 48,
                  border: "10px solid #D9A441",
                  borderBottom: "none",
                  borderRadius: "34px 34px 0 0",
                }}
              />
              <div
                style={{
                  width: 128,
                  height: 94,
                  borderRadius: 18,
                  backgroundColor: "#D9A441",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", fontSize: 19, color: "#C9D6CE" }}>
              Sin cuentas ni correos.
            </div>
            <div style={{ display: "flex", fontSize: 17, color: "#8FA79A" }}>
              amigosecreto.delfostrading.com
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
