import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { fetchLinkPreview, corsImage, isValidHttpUrl, normalizeUrl } from "../utils/api";


const cls = (...xs) => xs.filter(Boolean).join(" ");


export default function ScreenshotTool() {
    const [input, setInput] = useState("");
    const [url, setUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [preview, setPreview] = useState(null);
    const [history, setHistory] = useState(() => {
        try {
            const raw = localStorage.getItem("shot_history_v1");
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });
    const [dark, setDark] = useState(() => {
        try {
            const raw = localStorage.getItem("shot_dark_v1");
            return raw ? JSON.parse(raw) : true;
        } catch {
            return true;
        }
    });


    const cardRef = useRef(null);
    const outRef = useRef(null);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", dark);
        localStorage.setItem("shot_dark_v1", JSON.stringify(dark));
    }, [dark]);


    useEffect(() => {
        localStorage.setItem("shot_history_v1", JSON.stringify(history.slice(0, 15)));
    }, [history]);


    const domain = useMemo(() => {
        try {
            return url ? new URL(url).host : "";
        } catch {
            return "";
        }
    }, [url]);


    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        const normalized = normalizeUrl(input.trim());
        if (!isValidHttpUrl(normalized)) {
            setError("Please enter a valid http(s) URL.");
            return;
        }


        setError("");
        setLoading(true);
        setPreview(null);
        setUrl(normalized);


        try {
            const data = await fetchLinkPreview(normalized);
            const imageUrl = corsImage(data.image?.url || data.screenshot?.url || "");
            const logoUrl = corsImage(data.logo?.url || "");
            setPreview({
                title: data.title || domain,
                description: data.description || data.excerpt || "",
                publisher: data.publisher || domain,
                url: normalized,
                image: imageUrl,
                logo: logoUrl,
            });
            setHistory((h) => {
                const next = [{ url: normalized, at: Date.now() }, ...h.filter((x) => x.url !== normalized)];
                return next.slice(0, 15);
            });
        } catch (err) {
            setError("Could not load preview. Try a different URL.");
        } finally {
            setLoading(false);
        }
    }, [input, domain]);

    const handleCapture = useCallback(async () => {
        if (!cardRef.current) return;
        const node = cardRef.current;


        const imgs = Array.from(node.querySelectorAll("img"));
        await Promise.all(imgs.map((img) => new Promise((resolve) => {
            if (img.complete) return resolve();
            img.onload = img.onerror = () => resolve();
        })));


        const canvas = await html2canvas(node, {
            useCORS: true,
            backgroundColor: null,
            scale: Math.min(window.devicePixelRatio || 1.5, 2),
        });


        const dataUrl = canvas.toDataURL("image/png");
        if (outRef.current) {
            const img = new Image();
            img.src = dataUrl;
            img.alt = "Captured Preview";
            img.className = "w-full h-auto rounded-xl ring-1 ring-black/10";
            outRef.current.innerHTML = "";
            outRef.current.appendChild(img);
        }


        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `screenshot_${domain || "preview"}.png`;
        a.click();
    }, [domain]);

    return (
        <div className="min-h-screen w-full bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <div className="max-w-5xl mx-auto px-4 py-8">
                <header className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-semibold">Screenshot Tool</h1>
                    <button onClick={() => setDark((d) => !d)} className="px-3 py-2 rounded-xl ring-1">
                        {dark ? "Light" : "Dark"} mode
                    </button>
                </header>


                <form onSubmit={handleSubmit} className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 ring-1 mb-6">
                    <label htmlFor="url-input" className="block text-sm mb-2">Enter a URL</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <input
                            id="url-input"
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="https://example.com"
                            className="flex-1 px-4 py-3 rounded-xl ring-1"
                        />
                        <button type="submit" disabled={loading} className="px-4 py-3 rounded-xl bg-indigo-600 text-white">
                            {loading ? "Loading…" : "Load Preview"}
                        </button>
                    </div>
                    {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
                </form>

                <div className="grid lg:grid-cols-2 gap-6">
                    <div>
                        <div ref={cardRef} className="rounded-2xl ring-1 p-4 bg-white dark:bg-slate-900">
                            {preview ? (
                                <>
                                    <img src={preview.image} alt="preview" className="w-full rounded-lg mb-3" crossOrigin="anonymous" />
                                    <h2 className="text-lg font-semibold">{preview.title}</h2>
                                    <p className="text-sm opacity-80">{preview.description}</p>
                                    <a href={preview.url} target="_blank" rel="noreferrer" className="text-sm underline mt-2 block">
                                        {preview.url}
                                    </a>
                                </>
                            ) : (
                                <p className="text-sm opacity-60">Preview will appear here</p>
                            )}
                        </div>
                        {preview && (
                            <button onClick={handleCapture} className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl">
                                Capture as PNG
                            </button>
                        )}
                    </div>


                    <div>
                        <div className="text-sm mb-2">Captured image</div>
                        <div ref={outRef} className="min-h-40 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl ring-1 text-sm">
                            No capture yet
                        </div>
                    </div>
                </div>
            </div >
        </div >
    );
}