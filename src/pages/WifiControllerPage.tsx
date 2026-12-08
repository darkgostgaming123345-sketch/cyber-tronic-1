import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Download, HelpCircle, Save, Sliders, Wifi } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { EffectCanvas } from '../components/EffectCanvas';
import { useApp } from '../context/AppContext';
import type { WifiProfile } from '../types/cms';

export const WifiControllerPage: React.FC = () => {
  const { wifiProfiles, saveWifiProfile, isAdmin, siteSettings } = useApp();
  const [activeTab, setActiveTab] = useState<'config' | 'docs' | 'troubleshooting'>('config');

  const initial = wifiProfiles[0] || {
    id: 'wifi-node-main',
    deviceName: 'CT-NODE-COLOMBO-01',
    ssid: 'CYBERTRONIC_STUDIO_24G',
    ipAddress: '192.168.4.1',
    protocol: 'WLED UDP' as const,
    pixelCount: 372,
    brightness: 190,
    chipset: 'WS2812B (GRB)',
    fpsLimit: 60,
  };

  const [profile, setProfile] = useState<WifiProfile>(initial);
  const [simulatedConnected, setSimulatedConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    document.title = `WiFi Controller — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const handleSavePreset = async () => {
    if (!isAdmin) {
      localStorage.setItem('cybertronic_wifi_draft_v1', JSON.stringify(profile));
      setStatusMessage('Preset saved locally in browser storage.');
      setTimeout(() => setStatusMessage(''), 3000);
      return;
    }
    try {
      await saveWifiProfile(profile);
      setStatusMessage('WiFi preset saved to Firestore.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleExportConfig = () => {
    const payload = JSON.stringify(
      {
        mode: 'SIMULATED_CONFIG_EXPORT',
        note: 'Upload this configuration JSON to your local ESP32 / WLED / CYBER TRONIC WiFi node over 192.168.x.x LAN.',
        ...profile,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.deviceName.toLowerCase()}_wifi_config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const estimatedPeakAmps = ((profile.pixelCount * 0.06 * (profile.brightness / 255))).toFixed(1);

  return (
    <PublicLayout>
      {/* Header + Sub-nav to SD Controller */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">WiFi Controller</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Wireless LED node configuration, pixel universe sizing, and hardware diagnostics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/wifi-controller"
            className="px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
          >
            WiFi Controller
          </Link>
          <Link
            to="/sd-controller"
            className="px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
          >
            SD Card Controller
          </Link>
        </div>
      </section>

      {/* Honest Simulation Notice */}
      <section className="p-4 rounded-md border border-warning/40 bg-warning/10 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-semibold">Simulated Hardware Preview (No Local LAN Bridge Active)</p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Cloud-hosted HTTPS browsers cannot reach private 192.168.x.x WiFi controller APIs directly without a local companion bridge or HTTP LAN session. Connection toggles and live frame previews below are simulated; use <strong>Export Controller JSON</strong> to flash physical hardware on your local network.
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('config')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${
            activeTab === 'config'
              ? 'bg-accent text-on-accent'
              : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Device &amp; LED Settings</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('docs')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${
            activeTab === 'docs'
              ? 'bg-accent text-on-accent'
              : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Documentation</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('troubleshooting')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${
            activeTab === 'troubleshooting'
              ? 'bg-accent text-on-accent'
              : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Troubleshooting</span>
        </button>
      </div>

      {activeTab === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Device Information & Status */}
          <section className="lg:col-span-5 flex flex-col gap-5 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">Device Information</h2>
              <span
                className={`font-mono text-xs px-2.5 py-1 rounded ${
                  simulatedConnected
                    ? 'bg-accent text-on-accent font-semibold'
                    : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {simulatedConnected ? 'Simulated Link Active' : 'Offline (Simulated)'}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs font-mono p-4 rounded bg-light-surface-container dark:bg-dark-surface-container">
              <div>
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Node ID</dt>
                <dd className="font-semibold mt-0.5">{profile.deviceName}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Target IP</dt>
                <dd className="font-semibold mt-0.5 tabular-nums">{profile.ipAddress}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Est. Current</dt>
                <dd className="font-semibold mt-0.5 tabular-nums">{estimatedPeakAmps} A @ 5V</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Data Rate</dt>
                <dd className="font-semibold mt-0.5 tabular-nums">{profile.fpsLimit} FPS</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setSimulatedConnected((v) => !v)}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold hover:border-light-primary dark:hover:border-accent"
            >
              <Wifi className="w-4 h-4" />
              <span>{simulatedConnected ? 'Stop Simulated Preview' : 'Test Simulated Handshake'}</span>
            </button>

            <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <p className="text-xs font-semibold mb-2">Simulated Output Frame Preview</p>
              <EffectCanvas
                animationType="wave"
                primaryColor="#B7F000"
                secondaryColor="#F7F7F3"
                speed={Math.max(1, Math.round(profile.fpsLimit / 12))}
                paused={!simulatedConnected}
              />
            </div>
          </section>

          {/* WiFi + LED + Controller Settings */}
          <section className="lg:col-span-7 flex flex-col gap-5 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <h2 className="font-headline text-lg font-bold">WiFi &amp; LED Configuration</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Controller Name</span>
                <input
                  type="text"
                  value={profile.deviceName}
                  onChange={(e) => setProfile({ ...profile, deviceName: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">WiFi SSID (2.4 GHz)</span>
                <input
                  type="text"
                  value={profile.ssid}
                  onChange={(e) => setProfile({ ...profile, ssid: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Static / AP IP Address</span>
                <input
                  type="text"
                  value={profile.ipAddress}
                  onChange={(e) => setProfile({ ...profile, ipAddress: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Streaming Protocol</span>
                <select
                  value={profile.protocol}
                  onChange={(e) =>
                    setProfile({ ...profile, protocol: e.target.value as WifiProfile['protocol'] })
                  }
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                >
                  <option value="WLED UDP">WLED UDP</option>
                  <option value="Art-Net">Art-Net</option>
                  <option value="E1.31 sACN">E1.31 sACN</option>
                  <option value="HTTP API">HTTP JSON API</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">LED Chipset</span>
                <select
                  value={profile.chipset}
                  onChange={(e) => setProfile({ ...profile, chipset: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                >
                  <option value="WS2812B (GRB)">WS2812B (GRB)</option>
                  <option value="WS2811 (RGB)">WS2811 (RGB)</option>
                  <option value="SK6812 (RGBW)">SK6812 (RGBW)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Total Pixel Count</span>
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={profile.pixelCount}
                  onChange={(e) => setProfile({ ...profile, pixelCount: Number(e.target.value) })}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm font-mono tabular-nums"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Brightness Limiter</span>
                  <span className="font-mono tabular-nums">{profile.brightness} / 255</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={255}
                  value={profile.brightness}
                  onChange={(e) => setProfile({ ...profile, brightness: Number(e.target.value) })}
                  className="w-full accent-[#111111] dark:accent-[#B7F000]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Target FPS Limit</span>
                  <span className="font-mono tabular-nums">{profile.fpsLimit} FPS</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={120}
                  value={profile.fpsLimit}
                  onChange={(e) => setProfile({ ...profile, fpsLimit: Number(e.target.value) })}
                  className="w-full accent-[#111111] dark:accent-[#B7F000]"
                />
              </label>
            </div>

            {statusMessage && (
              <p className="text-xs text-success dark:text-accent font-medium">{statusMessage}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSavePreset}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Preset</span>
              </button>
              <button
                type="button"
                onClick={handleExportConfig}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-accent text-on-accent text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Controller JSON</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'docs' && (
        <section className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4 text-sm leading-relaxed">
          <h2 className="font-headline text-xl font-bold">CYBER TRONIC WiFi Controller Wiring &amp; API Guide</h2>
          <ol className="list-decimal pl-5 flex flex-col gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <li>Power the controller and LED strip with a common GND reference and a regulated 5V DC SMP power supply.</li>
            <li>Connect a 330-ohm resistor in series on the Data (DIN) line when the controller cable exceeds 1 meter.</li>
            <li>Join the controller's 2.4 GHz setup hotspot (<code className="font-mono">192.168.4.1</code>) and upload your exported JSON preset.</li>
            <li>For Art-Net / E1.31 live shows, disable power-saving WiFi sleep on the router and keep pixel runs under 600 LEDs per data pin for 60 FPS.</li>
          </ol>
        </section>
      )}

      {activeTab === 'troubleshooting' && (
        <section className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4 text-sm">
          <h2 className="font-headline text-xl font-bold">Hardware Troubleshooting Checklist</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded bg-light-surface-container dark:bg-dark-surface-container">
              <h3 className="font-semibold">LEDs flickering or random colors</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Verify that the controller GND and the 5V SMP negative terminal (-V) are tied together. Confirm chipset order (GRB for WS2812B vs RGB for WS2811).
              </p>
            </div>
            <div className="p-4 rounded bg-light-surface-container dark:bg-dark-surface-container">
              <h3 className="font-semibold">Dim orange tint at end of 5M strip</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Voltage drop across copper traces. Inject 5V and GND at the tail end of every 5-meter WS2812B reel.
              </p>
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
};
