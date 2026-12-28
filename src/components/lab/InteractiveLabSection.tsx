import { useMemo, useState } from 'react'
import { Check, Copy, Moon, Network, Palette, Phone, Sun } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import RevealHeading from '@/components/bits/RevealHeading'
import { toggleThemeWithIris, useTheme } from '@/lib/theme'

type LabTabId = 'osint' | 'cidr' | 'tokens'

interface PrefixRule {
  prefix: string
  country: string
  iso: string
  tz: string
  carrier: string
  lineType: string
}

const PREFIX_TABLE: readonly PrefixRule[] = [
  { prefix: '+9230', country: 'Pakistan', iso: 'PK', tz: 'Asia/Karachi (PKT)', carrier: 'Jazz / Mobilink GSM', lineType: 'Mobile' },
  { prefix: '+9231', country: 'Pakistan', iso: 'PK', tz: 'Asia/Karachi (PKT)', carrier: 'Zong 4G (CMPak)', lineType: 'Mobile' },
  { prefix: '+9232', country: 'Pakistan', iso: 'PK', tz: 'Asia/Karachi (PKT)', carrier: 'Jazz / Warid LTE', lineType: 'Mobile' },
  { prefix: '+9233', country: 'Pakistan', iso: 'PK', tz: 'Asia/Karachi (PKT)', carrier: 'Ufone PTML', lineType: 'Mobile' },
  { prefix: '+9234', country: 'Pakistan', iso: 'PK', tz: 'Asia/Karachi (PKT)', carrier: 'Telenor Pakistan', lineType: 'Mobile' },
  { prefix: '+92', country: 'Pakistan', iso: 'PK', tz: 'Asia/Karachi (PKT)', carrier: 'PTCL / National Trunk', lineType: 'Landline / VoIP' },
  { prefix: '+1415', country: 'United States', iso: 'US', tz: 'America/Los_Angeles (PST)', carrier: 'San Francisco Bay NPA', lineType: 'Mobile / VoIP' },
  { prefix: '+1212', country: 'United States', iso: 'US', tz: 'America/New_York (EST)', carrier: 'Manhattan Metro NPA', lineType: 'Fixed / Mobile' },
  { prefix: '+1', country: 'North America (NANP)', iso: 'US/CA', tz: 'UTC-5 to UTC-8', carrier: 'NANP Carrier Block', lineType: 'Standard' },
  { prefix: '+447', country: 'United Kingdom', iso: 'GB', tz: 'Europe/London (GMT)', carrier: 'UK Mobile Block (EE/O2/Vodafone)', lineType: 'Mobile' },
  { prefix: '+44', country: 'United Kingdom', iso: 'GB', tz: 'Europe/London (GMT)', carrier: 'BT / UK Geographic', lineType: 'Fixed' },
  { prefix: '+9715', country: 'United Arab Emirates', iso: 'AE', tz: 'Asia/Dubai (GST)', carrier: 'Etisalat / du Mobile', lineType: 'Mobile' },
  { prefix: '+971', country: 'United Arab Emirates', iso: 'AE', tz: 'Asia/Dubai (GST)', carrier: 'UAE Telecom Trunk', lineType: 'Fixed' },
]

const SAMPLE_NUMBERS = [
  '+92 300 4829104',
  '+92 321 7741209',
  '+1 415 555 0198',
  '+44 7700 900123',
  '+971 50 482 1190',
] as const

function parseE164(raw: string) {
  const compact = raw.replace(/[\s\-()]/g, '')
  const normalized = compact.startsWith('+') ? compact : `+${compact.replace(/^\+/, '')}`
  const digitsOnly = normalized.replace(/\D/g, '')
  const valid = /^\+[1-9]\d{7,14}$/.test(normalized)
  const match =
    PREFIX_TABLE.find((entry) => normalized.startsWith(entry.prefix)) ?? {
      prefix: normalized.slice(0, 4) || '+',
      country: digitsOnly.length >= 2 ? 'International / Custom Prefix' : 'Awaiting input',
      iso: 'INTL',
      tz: 'UTC (Region lookup)',
      carrier: 'Unlisted carrier block',
      lineType: valid ? 'Standard E.164' : 'Incomplete',
    }
  return { normalized, valid, digitsCount: digitsOnly.length, ...match }
}

const CIDR_PRESETS = [
  { cidr: '10.24.0.18/24', label: '10.24.0.18/24 (Ops VLAN)' },
  { cidr: '192.168.100.12/26', label: '192.168.100.12/26 (Office)' },
  { cidr: '172.16.42.9/28', label: '172.16.42.9/28 (Lab VPN)' },
  { cidr: '10.8.0.1/22', label: '10.8.0.1/22 (Cloud VPC)' },
] as const

const DNS_RESOLVERS = [
  { id: 'cf', label: 'Cloudflare 1.1.1.1', primary: '1.1.1.1', secondary: '1.0.0.1', mode: 'DoH / UDP' },
  { id: 'q9', label: 'Quad9 9.9.9.9', primary: '9.9.9.9', secondary: '149.112.112.112', mode: 'Malware Filter' },
  { id: 'dot', label: 'Internal DoT 10.8.0.1', primary: '10.8.0.1', secondary: '10.8.0.2', mode: 'TLS Encrypted' },
] as const

function computeCidr(cidrInput: string) {
  const [ipStr, prefixStr] = cidrInput.split('/')
  const prefix = Math.min(30, Math.max(8, Number.parseInt(prefixStr ?? '24', 10) || 24))
  const octets = (ipStr ?? '10.24.0.18').split('.').map((n) => Math.min(255, Math.max(0, Number.parseInt(n, 10) || 0)))
  while (octets.length < 4) octets.push(0)
  const ipNum = (((octets[0] << 24) >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3]) >>> 0
  const maskNum = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0
  const netNum = (ipNum & maskNum) >>> 0
  const bcastNum = (netNum | (~maskNum >>> 0)) >>> 0
  const toIp = (n: number) =>
    `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`
  const totalHosts = Math.max(0, 2 ** (32 - prefix) - 2)
  return {
    cidr: `${toIp(ipNum)}/${prefix}`,
    network: toIp(netNum),
    broadcast: toIp(bcastNum),
    netmask: toIp(maskNum),
    firstUsable: toIp((netNum + 1) >>> 0),
    lastUsable: toIp((bcastNum - 1) >>> 0),
    usableHosts: totalHosts.toLocaleString('en-US'),
  }
}

const DARK_SPECIMEN = [
  { token: '--bg-canvas', label: 'Obsidian Canvas', hex: '#070807' },
  { token: '--surface-1', label: 'Anodized Surface', hex: '#0E110E' },
  { token: '--ink-primary', label: 'Warm Bone Ink', hex: '#ECEEE8' },
  { token: '--accent-fill', label: 'Acid Lime Accent', hex: '#C8FF00' },
  { token: '--signal-coral', label: 'Telemetry Signal', hex: '#FF4D36' },
] as const

const LIGHT_SPECIMEN = [
  { token: '--bg-canvas', label: 'Desert Limestone', hex: '#DDD4C4' },
  { token: '--surface-1', label: 'Warm Putty Clay', hex: '#E8E0D2' },
  { token: '--ink-primary', label: 'Deep Espresso Ink', hex: '#191410' },
  { token: '--accent-fill', label: 'Intl. Vermilion', hex: '#D9381E' },
  { token: '--status-dot', label: 'Botanical Teal', hex: '#1B5E4A' },
] as const

/**
 * Section (`#lab`) — Playable Interactive Lab & CLI Bench:
 *  - Sandbox 01: Live E.164 Carrier & Prefix Decoder (PhonSint playground)
 *  - Sandbox 02: Live Linux CIDR Subnet & DNS Route Generator (Net Switch playground)
 *  - Sandbox 03: Live Dual-Theme Hardware Token Specimen with one-click copy & iris toggle
 */
export default function InteractiveLabSection() {
  const [tab, setTab] = useState<LabTabId>('osint')
  const [phoneInput, setPhoneInput] = useState<string>(SAMPLE_NUMBERS[0])
  const [cidr, setCidr] = useState<string>(CIDR_PRESETS[0].cidr)
  const [dnsId, setDnsId] = useState<string>(DNS_RESOLVERS[0].id)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)
  const theme = useTheme()

  const parsedPhone = useMemo(() => parseE164(phoneInput), [phoneInput])
  const subnet = useMemo(() => computeCidr(cidr), [cidr])
  const resolver = DNS_RESOLVERS.find((d) => d.id === dnsId) ?? DNS_RESOLVERS[0]
  const specimenTokens = theme === 'light' ? LIGHT_SPECIMEN : DARK_SPECIMEN

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedToken(hex)
      window.setTimeout(() => setCopiedToken(null), 1600)
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <section
      id="lab"
      aria-labelledby="lab-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              04 / Interactive Lab
            </span>

            <RevealHeading
              id="lab-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'CLI & UI' }, { text: 'SANDBOX.', accent: true }]}
            />
          </div>

          <p className="max-w-[44ch] font-sans text-[16px] leading-[1.65] text-[var(--ink-muted)] lg:text-right sm:text-[17px]">
            Try three real interactive micro-tools straight in the browser — inspired by PhonSint,
            Net Switch, and this site&apos;s dual-theme hardware engine.
          </p>
        </div>

        {/* Main Workbench Shell */}
        <AnodizedSurface className="mt-12 overflow-hidden rounded-[36px] p-5 sm:rounded-[44px] sm:p-8 lg:p-10">
          {/* Sandbox Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Interactive lab tools"
            className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6"
          >
            <div className="inline-flex flex-wrap gap-2 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-1.5 sm:rounded-full">
              {(
                [
                  { id: 'osint', label: '01 · E.164 OSINT Parser', icon: Phone },
                  { id: 'cidr', label: '02 · CIDR & DNS Bench', icon: Network },
                  { id: 'tokens', label: '03 · Dual-Theme Specimen', icon: Palette },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = tab === id
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(id)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-bold transition-colors ${
                      active
                        ? 'border border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>

            <span className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
              CLIENT-SIDE · ZERO LATENCY
            </span>
          </div>

          <AnimatePresence mode="wait">
            {/* SANDBOX 01: E.164 OSINT Prefix & Carrier Parser */}
            {tab === 'osint' && (
              <motion.div
                key="lab-osint"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
              >
                <div className="space-y-5 lg:col-span-5">
                  <div>
                    <label
                      htmlFor="lab-e164-input"
                      className="mb-2 block font-mono text-[10.5px] font-bold tracking-[0.14em] text-[var(--ink-muted)] uppercase"
                    >
                      Enter E.164 Number or Prefix
                    </label>
                    <input
                      id="lab-e164-input"
                      type="text"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+92 300 4829104"
                      className="w-full rounded-[18px] border border-[var(--border-strong)] bg-[var(--surface-2)] px-4.5 py-3.5 font-mono text-[15px] font-semibold text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent-ink)]"
                    />
                  </div>

                  <div>
                    <span className="mb-2.5 block font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                      Quick Test Presets
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SAMPLE_NUMBERS.map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setPhoneInput(num)}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                            phoneInput === num
                              ? 'border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-well)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="font-sans text-[14px] leading-relaxed text-[var(--ink-muted)]">
                    Modeled on <strong className="text-[var(--ink-primary)]">PhonSint</strong> —
                    validates ITU-T E.164 formatting, identifies regional numbering blocks, and maps
                    timezone + carrier signatures locally.
                  </p>
                </div>

                {/* Smoked OLED Output Readout */}
                <div className="rounded-[28px] border border-white/10 bg-[#0B0E0B] p-6 text-[#ECEEE8] sm:p-7 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 font-mono text-[11px]">
                    <span className="font-bold text-[#C8FF00]">PHONSINT // LIVE DECODER</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        parsedPhone.valid
                          ? 'bg-[#C8FF00]/15 text-[#C8FF00]'
                          : 'bg-[#FF4D36]/18 text-[#FF6B5B]'
                      }`}
                    >
                      {parsedPhone.valid ? 'VALID E.164' : 'INCOMPLETE'}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div className="rounded-[18px] border border-white/[0.08] bg-[#121612] p-4">
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
                        COUNTRY / ISO
                      </span>
                      <p className="mt-1 font-display text-[15px] font-bold text-[#ECEEE8]">
                        {parsedPhone.country} ({parsedPhone.iso})
                      </p>
                    </div>
                    <div className="rounded-[18px] border border-white/[0.08] bg-[#121612] p-4">
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
                        CARRIER SIGNATURE
                      </span>
                      <p className="mt-1 font-display text-[15px] font-bold text-[#C8FF00]">
                        {parsedPhone.carrier}
                      </p>
                    </div>
                    <div className="rounded-[18px] border border-white/[0.08] bg-[#121612] p-4">
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
                        TIMEZONE
                      </span>
                      <p className="mt-1 font-mono text-[13px] font-semibold text-[#ECEEE8]">
                        {parsedPhone.tz}
                      </p>
                    </div>
                    <div className="rounded-[18px] border border-white/[0.08] bg-[#121612] p-4">
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
                        LINE TYPE · DIGITS
                      </span>
                      <p className="mt-1 font-mono text-[13px] font-semibold text-[#ECEEE8]">
                        {parsedPhone.lineType} · {parsedPhone.digitsCount} digits
                      </p>
                    </div>
                  </div>

                  <pre className="mt-4 overflow-x-auto rounded-[18px] border border-white/[0.08] bg-[#080A08] p-4 font-mono text-[11.5px] leading-relaxed text-[#A8B2AA]">
                    {JSON.stringify(
                      {
                        e164: parsedPhone.normalized,
                        valid: parsedPhone.valid,
                        iso: parsedPhone.iso,
                        carrier: parsedPhone.carrier,
                        timezone: parsedPhone.tz,
                      },
                      null,
                      2,
                    )}
                  </pre>
                </div>
              </motion.div>
            )}

            {/* SANDBOX 02: Linux CIDR & DNS Route Bench */}
            {tab === 'cidr' && (
              <motion.div
                key="lab-cidr"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
              >
                <div className="space-y-5 lg:col-span-5">
                  <div>
                    <span className="mb-2.5 block font-mono text-[10.5px] font-bold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                      Select Subnet Block (CIDR)
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {CIDR_PRESETS.map((preset) => (
                        <button
                          key={preset.cidr}
                          type="button"
                          onClick={() => setCidr(preset.cidr)}
                          className={`cursor-pointer rounded-[16px] border px-3.5 py-2.5 text-left font-mono text-[11px] font-bold transition-colors ${
                            cidr === preset.cidr
                              ? 'border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-well)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="mb-2.5 block font-mono text-[10.5px] font-bold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                      Target DNS Resolver
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {DNS_RESOLVERS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDnsId(d.id)}
                          className={`cursor-pointer rounded-full border px-3.5 py-2 font-mono text-[10.5px] font-bold transition-colors ${
                            dnsId === d.id
                              ? 'border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-well)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="font-sans text-[14px] leading-relaxed text-[var(--ink-muted)]">
                    Modeled on <strong className="text-[var(--ink-primary)]">Net Switch</strong> —
                    computes real IPv4 subnet boundaries, usable host ranges, and generates ready-to-run
                    Linux interface &amp; DNS commands.
                  </p>
                </div>

                {/* Smoked OLED Subnet + Bash Output */}
                <div className="rounded-[28px] border border-white/10 bg-[#0B0E0B] p-6 text-[#ECEEE8] sm:p-7 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 font-mono text-[11px]">
                    <span className="font-bold text-[#C8FF00]">NET-SWITCH // CIDR CALCULATOR</span>
                    <span className="text-[#8D968F]">{subnet.usableHosts} USABLE HOSTS</span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-[16px] border border-white/[0.08] bg-[#121612] p-3.5">
                      <span className="font-mono text-[9px] text-[#8D968F] uppercase">NETWORK</span>
                      <p className="mt-1 font-mono text-[13px] font-bold text-[#ECEEE8]">
                        {subnet.network}
                      </p>
                    </div>
                    <div className="rounded-[16px] border border-white/[0.08] bg-[#121612] p-3.5">
                      <span className="font-mono text-[9px] text-[#8D968F] uppercase">NETMASK</span>
                      <p className="mt-1 font-mono text-[13px] font-bold text-[#ECEEE8]">
                        {subnet.netmask}
                      </p>
                    </div>
                    <div className="col-span-2 rounded-[16px] border border-white/[0.08] bg-[#121612] p-3.5 sm:col-span-1">
                      <span className="font-mono text-[9px] text-[#8D968F] uppercase">BROADCAST</span>
                      <p className="mt-1 font-mono text-[13px] font-bold text-[#C8FF00]">
                        {subnet.broadcast}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[18px] border border-white/[0.08] bg-[#080A08] p-4 font-mono text-[12px] leading-[1.7]">
                    <p className="text-[#8D968F]">
                      # Usable range: {subnet.firstUsable} – {subnet.lastUsable}
                    </p>
                    <p className="mt-1 text-[#ECEEE8]">
                      $ sudo ip addr replace {subnet.cidr} dev eth0
                    </p>
                    <p className="text-[#ECEEE8]">
                      $ sudo resolvectl dns eth0 {resolver.primary} {resolver.secondary}
                    </p>
                    <p className="mt-1 font-semibold text-[#C8FF00]">
                      [ok] Route active · DNS mode: {resolver.mode}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SANDBOX 03: Live Dual-Theme Hardware Token Specimen */}
            {tab === 'tokens' && (
              <motion.div
                key="lab-tokens"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[var(--accent-ink)] uppercase">
                      ACTIVE EDITION :: {theme === 'light' ? 'TERRACOTTA CLAY (LIGHT)' : 'OBSIDIAN FIELD (DARK)'}
                    </p>
                    <p className="mt-1 font-sans text-[14.5px] text-[var(--ink-muted)]">
                      Click any swatch to copy its exact hex value, or flip the hardware edition live
                      to test the iris transition and 3D shader tokens.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect()
                      toggleThemeWithIris({
                        x: rect.left + rect.width / 2,
                        y: rect.top + rect.height / 2,
                      })
                    }}
                    className="btn-lime-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 font-mono text-[11px] font-bold tracking-[0.1em] uppercase"
                  >
                    {theme === 'light' ? (
                      <>
                        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Switch to Obsidian Dark</span>
                      </>
                    ) : (
                      <>
                        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Switch to Terracotta Clay</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                  {specimenTokens.map((swatch) => {
                    const isCopied = copiedToken === swatch.hex
                    return (
                      <button
                        key={swatch.token}
                        type="button"
                        onClick={() => void copyHex(swatch.hex)}
                        data-cursor="COPY"
                        className="group flex cursor-pointer flex-col justify-between rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-4 text-left transition-colors hover:border-[var(--accent-ink)]"
                      >
                        <div
                          className="h-20 w-full rounded-[16px] border border-black/15"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <div className="mt-4">
                          <p className="font-display text-[13px] font-extrabold text-[var(--ink-primary)]">
                            {swatch.label}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
                            <span>{swatch.hex}</span>
                            {isCopied ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[var(--accent-ink)]">
                                <Check className="h-3 w-3" />
                                Copied
                              </span>
                            ) : (
                              <Copy className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" />
                            )}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </AnodizedSurface>
      </div>
    </section>
  )
}
