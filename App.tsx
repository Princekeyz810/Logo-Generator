
import React, { useState, useCallback } from 'react';
import { generateLogoSvg } from './services/geminiService';
import { LoadingSpinner, MagicWandIcon, CopyIcon, CheckIcon, DownloadIcon } from './components/Icons';

const App: React.FC = () => {
  const [logoStyle, setLogoStyle] = useState<string>('A modern, minimalist crown icon combined with a key. Sleek lines, monochrome, and tech-inspired.');
  const [svgCode, setSvgCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  const handleGenerateClick = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSvgCode(null);

    try {
      const generatedSvg = await generateLogoSvg(logoStyle);
      setSvgCode(generatedSvg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [logoStyle]);

  const handleCopyClick = useCallback(() => {
    if (!svgCode) return;
    navigator.clipboard.writeText(svgCode).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }).catch(err => {
      console.error('Failed to copy SVG code: ', err);
    });
  }, [svgCode]);

  const handleDownloadClick = useCallback(() => {
    if (!svgCode) return;

    const blob = new Blob([svgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'princekeyz-logo.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [svgCode]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2">
            Princekeyz Logo Generator
          </h1>
          <p className="text-lg text-gray-400">
            Describe your vision and let AI craft the perfect SVG logo.
          </p>
        </header>

        <main>
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 shadow-2xl border border-gray-700">
            <div className="mb-4">
              <label htmlFor="logo-style" className="block text-sm font-medium text-gray-300 mb-2">
                Describe the logo style
              </label>
              <textarea
                id="logo-style"
                rows={3}
                className="w-full bg-gray-900/70 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 placeholder-gray-500"
                placeholder="e.g., vintage, minimalist, futuristic..."
                value={logoStyle}
                onChange={(e) => setLogoStyle(e.target.value)}
              />
            </div>
            <button
              onClick={handleGenerateClick}
              disabled={isLoading || !logoStyle.trim()}
              className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-md transition-all duration-300 transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner className="mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <MagicWandIcon className="mr-2" />
                  Generate Logo
                </>
              )}
            </button>
          </div>

          <div className="mt-8">
            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-md text-center">
                <p><strong>Error:</strong> {error}</p>
              </div>
            )}

            {svgCode && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 shadow-2xl border border-gray-700">
                <h2 className="text-2xl font-semibold text-white text-center mb-6">Your Generated Logo</h2>
                <div className="flex justify-center items-center bg-dots-pattern p-8 rounded-lg mb-6 min-h-[250px] border border-gray-700">
                  <div
                    className="w-48 h-48 text-white transition-transform duration-300 hover:scale-110"
                    dangerouslySetInnerHTML={{ __html: svgCode }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={handleCopyClick}
                    className="w-full flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gray-500"
                  >
                    {copySuccess ? (
                      <>
                        <CheckIcon className="mr-2 text-green-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <CopyIcon className="mr-2" />
                        Copy SVG Code
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDownloadClick}
                    className="w-full flex items-center justify-center bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 px-4 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-sky-500"
                  >
                    <DownloadIcon className="mr-2" />
                    Download SVG
                  </button>
                </div>
              </div>
            )}
            
            {!isLoading && !svgCode && !error && (
              <div className="text-center text-gray-500 mt-12">
                <p>Your generated logo will appear here.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
