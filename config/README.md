# Served configuration

Everything Swavan Studio is told by us hangs off this directory. The app
compiles in one base URL — `https://studio.swavan.io/config` — and refuses to
read configuration from anywhere else, because this is the trust root: these
files carry the digests that vouch for everything they point at.

**The paths are not decorative.** The app builds each URL from that base and
checks the result against the base before fetching it, so a file served at a
different path is not read, and the app silently falls back to its compiled-in
defaults instead. That is exactly what happened to the speech model
catalogue, which was first published at `/ai/config.json`: nothing was ever
read from it.

| Path | Read by | Falls back to |
|---|---|---|
| `config/ai/index.json` | the AI runtime list | a compiled-in list of runtimes |
| `config/ai/<runtime>.json` | one runtime's artifacts | a compiled-in endpoint |
| `config/ai/speech-models.json` | on-device speech models | compiled-in URLs and digests |
| `config/ai/knowledge-models.json` | embedding models | compiled-in URLs and digests |
| `config/plugins/releases.json` | plugin releases | nothing; no releases are offered |
| `config/vpn/openvpn.json` | which OpenVPN versions work, and how to get one | built-in per-platform guidance |

The app-side definitions live in `src-tauri/src/service/ai/runtimes/catalogue.rs`
in the `ssh-studio` repository: `DEFAULT_BASE` is the base, and `index_url`,
`runtime_url` and `config_url` build these paths. Change a path here and you
must change it there in the same release, or the file stops being read.

## Rules every file here inherits

- **HTTPS only, from this host.** Plain HTTP is accepted only for a loopback
  address, and only when someone has deliberately pointed the app elsewhere
  with `SWAVAN_AI_CATALOGUE_BASE`.
- **Artifacts may live anywhere.** What protects a download is the `sha256` in
  the file that names it, not where it is hosted — so a model can come from
  Hugging Face and a release from GitHub.
- **Nothing here grants permission.** A served file can say where to get
  something and what its digest must be. It cannot widen what the app or the
  privileged VPN helper will *run*: those rules are compiled in.
- **Unknown fields are ignored**, so a file may carry `version`, `updated` and
  `note` for the humans reading it.
- **A bad file is ignored, not obeyed.** Each entry is validated on its own,
  and one malformed row does not discard the rest.

## `vpn/openvpn.json`

Studio never bundles or downloads OpenVPN. It finds the one already on the
machine, and the privileged helper will only start a binary that nobody but
root can change — which is why Homebrew's copy is refused on macOS.

`supported` is the version range: `minimum` is what the rendered
configuration needs (`data-ciphers` and `tls-crypt-v2` arrived in 2.5) and
`testedThrough` is the newest release we have driven. A newer OpenVPN is used
and reported as untested rather than refused. A published `minimum` below the
app's own floor is ignored, since the app would be repeating a claim it knows
to be false.

`platforms` is keyed as the app spells the operating system: `macos`, `linux`,
`windows`. A platform with no entry gets the built-in guidance, never another
platform's — which would name the wrong package manager.
