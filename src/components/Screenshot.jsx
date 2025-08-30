import React from "react";
import { useState, useRef } from "react";

export default function Screenshot() {
    const [url, setUrl] = useState("");
    const [screenshot, setScreenshot] = useState(null);
    const [dark, setDark] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const outRef = useRef(null);

    console.log("loading", loading);
    console.log("screenshot", screenshot);

    const captureScreenshot = async (e) => {
        e.preventDefault();
        if (!url) return setError("Please enter a URL");

        setError(null);
        setLoading(true);
        try {
            const apiKey = "PER3EXT-T374Z1T-J1FNZXP-N6YDR8G"; // replace with your ScreenshotAPI.net key
            const apiUrl = `https://shot.screenshotapi.net/screenshot?token=${apiKey}&url=${encodeURIComponent(
                url
            )}&output=image&file_type=png&full_page=true`;

            setScreenshot(apiUrl);
        } catch (err) {
            console.error("Screenshot error:", err);
            setError("Failed to capture screenshot");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className={`min-h-screen w-full ${dark ? "bg-slate-950 text-slate-100" : "bg-white text-slate-900"
                }`}
        >
            <div className="max-w-5xl mx-auto px-4 py-8">
                {/* Header */}
                <header className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-semibold">Screenshot Tool</h1>
                    <button
                        onClick={() => setDark((d) => !d)}
                        className="px-3 py-2 rounded-xl ring-1"
                    >
                        {dark ? "Light" : "Dark"} mode
                    </button>
                </header>

                {/* Input Form */}
                <form
                    onSubmit={captureScreenshot}
                    className={`${dark ? "bg-slate-900" : "bg-slate-50"
                        } rounded-2xl p-4 ring-1 mb-6`}
                >
                    <label htmlFor="url-input" className="block text-sm mb-2">
                        Enter a URL
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <input
                            id="url-input"
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com"
                            className="flex-1 px-4 py-3 rounded-xl ring-1"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-3 rounded-xl bg-indigo-600 text-white"
                        >
                            {loading ? "Loading…" : "Load Preview"}
                        </button>
                    </div>
                    {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
                </form>

                {/* Grid Layout */}
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Left: Preview */}
                    <div>
                        <div
                            className={`rounded-2xl ring-1 p-4 ${dark ? "bg-slate-900" : "bg-white"
                                }`}
                        >
                            {screenshot ? (
                                <img
                                    src={screenshot}
                                    alt="preview"
                                    className="w-full rounded-lg mb-3"
                                // crossOrigin="anonymous"
                                />
                            ) : (
                                <p className="text-sm opacity-60">Preview will appear here</p>
                            )}
                        </div>
                    </div>

                    {/* Right: Captured output */}
                    <div>
                        <div className="text-sm mb-2">Captured image</div>
                        <div
                            ref={outRef}
                            className={`min-h-40 p-3 rounded-xl ring-1 text-sm ${dark ? "bg-slate-900" : "bg-slate-50"
                                }`}
                        >
                            {screenshot ? (
                                <img
                                    src={screenshot}
                                    alt="screenshot"
                                    className="rounded border"
                                />
                            ) : (
                                "No capture yet"
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
