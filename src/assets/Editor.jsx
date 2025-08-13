import { useState, useRef, useEffect } from "react";

export default function Editor() {
  const languages = [
    { key: "html", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg", alt: "HTML" },
    { key: "css", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg", alt: "CSS" },
    { key: "javascript", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg", alt: "JavaScript" },
  ];

  const getInitialCodes = () => {
    const saved = localStorage.getItem("codes");
    return saved ? JSON.parse(saved) : { html: "", css: "", javascript: "" };
  };

  const [language, setLanguage] = useState("html");
  const [codes, setCodes] = useState(getInitialCodes);
  const [srcDoc, setSrcDoc] = useState("");

  const scrollRef = useRef(null);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const scrollStartX = useRef(0);

  const centerScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const scrollWidth = container.scrollWidth;
    const clientWidth = container.clientWidth;
    container.scrollLeft = (scrollWidth - clientWidth) / 2;
  };

  useEffect(() => {
    centerScroll();
    window.addEventListener("resize", centerScroll);
    return () => window.removeEventListener("resize", centerScroll);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSrcDoc(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>${codes.css}</style>
        </head>
        <body>
          ${codes.html}
          <script>${codes.javascript}<\/script>
        </body>
        </html>
      `);
      localStorage.setItem("codes", JSON.stringify(codes));
    }, 300);
    return () => clearTimeout(timeout);
  }, [codes]);

  const saveCode = () => {
    const blob = new Blob([codes[language]], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${language}_code.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareCode = () => {
    const codeText = `
HTML:
${codes.html}

CSS:
${codes.css}

JavaScript:
${codes.javascript}
    `;

    if (navigator.share) {
      navigator.share({
        title: "Check out my code!",
        text: codeText
      }).catch(console.log);
    } else {
      const subject = encodeURIComponent("Check out my code!");
      const body = encodeURIComponent(codeText);
      window.open(`mailto:?subject=${subject}&body=${body}`);
    }
  };

  const onMouseDown = (e) => {
    isDragging.current = true;
    dragStartX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollStartX.current = scrollRef.current.scrollLeft;
  };
  const onMouseLeave = () => { isDragging.current = false; };
  const onMouseUp = () => { isDragging.current = false; };
  const onMouseMove = (e) => {
    if (!isDragging.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = x - dragStartX.current;
    scrollRef.current.scrollLeft = scrollStartX.current - walk;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100vw", background: "#222" }}>
      <div
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        onMouseUp={onMouseUp}
        onMouseMove={onMouseMove}
        style={{
          display: "flex", overflowX: "auto", whiteSpace: "nowrap", padding: "10px 0",
          background: "#333", cursor: isDragging.current ? "grabbing" : "grab", justifyContent: "center"
        }}
        className="hide-scrollbar"
      >
        {languages.map(({ key, logo, alt }) => (
          <button
            key={key}
            onClick={() => setLanguage(key)}
            style={{
              flex: "0 0 auto", margin: "0 12px", background: "transparent",
              border: "none", padding: 0, cursor: "pointer",
              opacity: key === language ? 1 : 0.6,
              filter: key === language ? "drop-shadow(0 0 5px #28a745)" : "none",
              transition: "opacity 0.3s, filter 0.3s",
              width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center"
            }}
            title={alt}
            aria-label={alt}
          >
            <img src={logo} alt={alt} style={{ maxWidth: "100%", maxHeight: "100%" }} draggable={false} />
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, height: "100%" }}>
        <textarea
          value={codes[language]}
          onChange={(e) => setCodes({ ...codes, [language]: e.target.value })}
          style={{
            flex: 1, height: "100%", resize: "none",
            background: "#1e1e1e", color: "#fff", padding: "10px",
            fontFamily: "monospace", fontSize: "14px", border: "none", outline: "none"
          }}
          placeholder={`Write your ${language} code here...`}
        />
        <iframe
          srcDoc={srcDoc}
          title="Live Preview"
          sandbox="allow-scripts"
          style={{ flex: 1, height: "100%", border: "none", background: "#fff" }}
        />
      </div>

      <div style={{ padding: "10px", background: "#333", display: "flex", gap: "10px" }}>
        <button onClick={saveCode} style={{ background: "#555", color: "white", padding: "5px 10px", border: "none", cursor: "pointer" }}>Save Code</button>
        <button onClick={shareCode} style={{ background: "#28a745", color: "white", padding: "5px 10px", border: "none", cursor: "pointer" }}>Share</button>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
