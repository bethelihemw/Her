
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../LanguageContext";

// Guess the platform from the profile link, for the vault form
function platformFromUrl(url) {
  const u = (url || "").toLowerCase();
  if (!u) return undefined;
  if (u.includes("t.me") || u.includes("telegram")) return "Telegram";
  if (u.includes("facebook") || u.includes("fb.com") || u.includes("fb.me")) return "Facebook";
  if (u.includes("tiktok")) return "TikTok";
  if (u.includes("instagram")) return "Instagram";
  if (u.includes("wa.me") || u.includes("whatsapp")) return "WhatsApp";
  return "Other";
}

/* ---------- Engine: transparent rule-based heuristics ---------- */
const LEET = {
  0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s"
};

const norm = (t) =>
  t.toLowerCase().replace(/\S+/g, (w) =>
    /[a-z]/.test(w) ? w.replace(/[013457@$]/g, (c) => LEET[c]) : w
  );

const toks = (s) =>
  norm(s).split(/[^a-z]+/).filter((x) => x.length >= 3);

const PLAT = [
  "facebook", "instagram", "tiktok", "twitter",
  "linkedin", "youtube", "telegram", "whatsapp"
];

const REAL = [
  "facebook.com", "fb.com", "fb.me", "instagram.com",
  "tiktok.com", "twitter.com", "x.com", "t.co",
  "linkedin.com", "youtube.com", "youtu.be",
  "t.me", "telegram.me", "wa.me", "whatsapp.com"
];

const isReal = (h) => REAL.some((d) => h === d || h.endsWith("." + d));

function hostOf(u) {
  try {
    const explicit = /^https?:\/\//i.test(u);
    const x = new URL(explicit ? u : "https://" + u);
    return {
      h: x.hostname.toLowerCase().replace(/^www\./, ""),
      http: /^http:\/\//i.test(u)
    };
  } catch {
    return null;
  }
}

export function analyzeAccount(f, t) {
  const I = [], good = [], na = [];

  const add = (g, p, title, why, confirm) =>
    I.push({
      g,
      p,
      t: t(title),
      why: t(why),
      confirm: t(confirm)
    });

  const u = f.username.trim();
  const dn = f.displayName.trim();
  const imp = f.impersonated.trim();
  const url = f.url.trim();
  const bio = f.bio.trim();

  const nu = norm(u);
  const compact = nu.replace(/[^a-z]/g, "");

  if (f.age === "new") {
    add(
      "Identity", 18,
      "fadSignalRecentTitle",
      "fadSignalRecentWhy",
      "fadSignalRecentConfirm"
    );
  } else if (f.age === "old") {
    good.push(t("fadSignalEstablished"));
  } else if (!f.age) {
    na.push(t("fadAgeField"));
  }

  if (u) {
    if (/\d{4,}/.test(u)) {
      add(
        "Identity", 8,
        "fadSignalLongDigitsTitle",
        "fadSignalLongDigitsWhy",
        "fadSignalLongDigitsConfirm"
      );
    }
  } else {
    na.push(t("fadUsernameField"));
  }

  if (u && dn) {
    const dt = toks(dn);
    if (dt.length && !dt.some((x) => compact.includes(x))) {
      add(
        "Identity", 8,
        "fadSignalNameMismatchTitle",
        "fadSignalNameMismatchWhy",
        "fadSignalNameMismatchConfirm"
      );
    }
  } else if (!dn) {
    na.push(t("fadDisplayNameField"));
  }

  if (/\b(official|real|verified|support|helpdesk)\b|_?(official|real)_?/.test(nu + " " + norm(dn))) {
    add(
      "Identity", 8,
      "fadSignalOfficialTitle",
      "fadSignalOfficialWhy",
      "fadSignalOfficialConfirm"
    );
  }

  if (imp) {
    const it = toks(imp);
    const join = it.join("");

    if (it.length && it.every((x) => norm(dn).includes(x))) {
      add(
        "Identity", 18,
        "fadSignalImpersonationTitle",
        "fadSignalImpersonationWhy",
        "fadSignalImpersonationConfirm"
      );
    }

    if (join.length >= 5 && compact.includes(join)) {
      add(
        "Identity", 12,
        "fadSignalHandleTitle",
        "fadSignalHandleWhy",
        "fadSignalHandleConfirm"
      );

      if (u !== nu) {
        add(
          "Identity", 4,
          "fadSignalLookalikeTitle",
          "fadSignalLookalikeWhy",
          "fadSignalLookalikeConfirm"
        );
      }
    }
  }

  if (f.photo) {
    add(
      "Identity", 20,
      "fadSignalCopiedPhotoTitle",
      "fadSignalCopiedPhotoWhy",
      "fadSignalCopiedPhotoConfirm"
    );
  }

  if (url) {
    const h = hostOf(url);

    if (!h) {
      na.push(t("fadProfileUrlField"));
    } else {
      const look = PLAT.find((p) => h.h.includes(p) && !isReal(h.h));

      if (look) {
        add(
          "Links", 25,
          "fadSignalImitatingLinkTitle",
          "fadSignalImitatingLinkWhy",
          "fadSignalImitatingLinkConfirm"
        );
      } else if (!isReal(h.h)) {
        add(
          "Links", 14,
          "fadSignalUnknownLinkTitle",
          "fadSignalUnknownLinkWhy",
          "fadSignalUnknownLinkConfirm"
        );
      } else {
        good.push(t("fadSignalRecognizedLink"));
      }

      if (/\.(xyz|top|click|work|rest|gq|tk|ml|cf|ga|icu|buzz)$/.test(h.h)) {
        add(
          "Links", 8,
          "fadSignalBadDomainTitle",
          "fadSignalBadDomainWhy",
          "fadSignalBadDomainConfirm"
        );
      }

      if (h.http) {
        add(
          "Links", 6,
          "fadSignalHttpTitle",
          "fadSignalHttpWhy",
          "fadSignalHttpConfirm"
        );
      }
    }
  } else {
    na.push(t("fadProfileUrlField"));
  }

  if (bio) {
    const b = norm(bio);

    if (/bit\.ly|tinyurl|cutt\.ly|rb\.gy|shorturl|t\.co\//.test(b)) {
      add(
        "Content", 12,
        "fadSignalShortLinkTitle",
        "fadSignalShortLinkWhy",
        "fadSignalShortLinkConfirm"
      );
    }

    if (/gift card|send money|crypto|investment|forex|dm for|loan|giveaway|you won|congratulations/.test(b)) {
      add(
        "Content", 14,
        "fadSignalScamBioTitle",
        "fadSignalScamBioWhy",
        "fadSignalScamBioConfirm"
      );
    }

    if (/whatsapp|telegram|text me|contact me on|dm me/.test(b)) {
      add(
        "Content", 8,
        "fadSignalOffPlatformTitle",
        "fadSignalOffPlatformWhy",
        "fadSignalOffPlatformConfirm"
      );
    }

    if (/urgent|act now|limited time|last chance/.test(b)) {
      add(
        "Content", 8,
        "fadSignalUrgencyTitle",
        "fadSignalUrgencyWhy",
        "fadSignalUrgencyConfirm"
      );
    }
  } else {
    na.push(t("fadBioText"));
  }

  const fo = f.followers === "" ? null : +f.followers;
  const fg = f.following === "" ? null : +f.following;

  if (fo !== null && fg !== null) {
    if (fg > 500 && fg > 20 * Math.max(fo, 1)) {
      add(
        "Behavior", 10,
        "fadSignalFollowRatioTitle",
        "fadSignalFollowRatioWhy",
        "fadSignalFollowRatioConfirm"
      );
    }

    if (f.age === "new" && fo > 5000) {
      add(
        "Behavior", 8,
        "fadSignalNewLargeTitle",
        "fadSignalNewLargeWhy",
        "fadSignalNewLargeConfirm"
      );
    }

    if (fo >= 200 && fg <= fo * 2 && f.age === "old") {
      good.push(t("fadSignalOrdinaryCounts"));
    }
  } else {
    na.push(t("fadFollowerCounts"));
  }

  if (f.repeated) {
    add(
      "Behavior", 12,
      "fadSignalRepeatedTitle",
      "fadSignalRepeatedWhy",
      "fadSignalRepeatedConfirm"
    );
  }

  if (
    f.age === "new" &&
    I.some((x) =>
      x.t === t("fadSignalImitatingLinkTitle") ||
      x.t === t("fadSignalImpersonationTitle")
    )
  ) {
    add(
      "Behavior", 8,
      "fadSignalCompoundingTitle",
      "fadSignalCompoundingWhy",
      "fadSignalCompoundingConfirm"
    );
  }

  const score = Math.min(100, I.reduce((a, x) => a + x.p, 0));

  const groups = {
    Identity: 0,
    Links: 0,
    Content: 0,
    Behavior: 0
  };

  I.forEach((x) => {
    groups[x.g] += x.p;
  });

  const provided = [
    u, url, dn, f.age,
    fo !== null && fg !== null ? 1 : "",
    bio, imp
  ].filter(Boolean).length;

  const completeness = Math.round((provided / 7) * 100);

  return {
    score,
    level: score < 30 ? "low" : score < 60 ? "med" : "high",
    label: score < 30
      ? t("fadRiskLow")
      : score < 60
        ? t("fadRiskMedium")
        : t("fadRiskHigh"),
    groups,
    indicators: [...I].sort((a, b) => b.p - a.p),
    good,
    na,
    completeness,
    coverage: completeness < 40
      ? "low"
      : completeness < 70
        ? "moderate"
        : "higher"
  };
}

/* ---------- Demo data (fictional) ---------- */
const EMPTY = {
  username: "",
  url: "",
  displayName: "",
  impersonated: "",
  age: "",
  followers: "",
  following: "",
  bio: "",
  photo: false,
  repeated: false
};

const DEMOS = {
  suspicious: {
    username: "@sara_0fficial12345",
    url: "http://instagram-login.xyz/sara",
    displayName: "Sara Bekele Official",
    impersonated: "Sara Bekele",
    age: "new",
    followers: "12",
    following: "2400",
    bio: "DM for gift card deals! bit.ly/win",
    photo: true,
    repeated: true
  },
  established: {
    username: "sara.bekele",
    url: "https://instagram.com/sara.bekele",
    displayName: "Sara Bekele",
    impersonated: "",
    age: "old",
    followers: "830",
    following: "420",
    bio: "Teacher in Addis. Coffee and books.",
    photo: false,
    repeated: false
  }
};

/* ---------- UI ---------- */
const sev = (p) =>
  p >= 18
    ? ["fadStrong", "s3"]
    : p >= 10
      ? ["fadModerate", "s2"]
      : ["fadMinor", "s1"];

const COLORS = {
  low: "var(--ok)",
  med: "var(--wn)",
  high: "var(--bad)"
};

function Gauge({ score, level, t }) {
  return (
    <svg
      viewBox="0 0 120 70"
      width="220"
      role="img"
      aria-label={`${t("fadHeading")}: ${score}/100`}
    >
      <path
        d="M10 62 A50 50 0 0 1 110 62"
        fill="none"
        stroke="var(--lav)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M10 62 A50 50 0 0 1 110 62"
        fill="none"
        stroke={COLORS[level]}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={`${score * 1.57} 157`}
      />
      <text
        x="60"
        y="58"
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill="currentColor"
      >
        {score}
      </text>
    </svg>
  );
}

const Bar = ({ pct }) => (
  <div className="bar">
    <i style={{ width: `${Math.min(100, pct)}%` }} />
  </div>
);

export default function FakeAccountDetector({
  onSaveEvidence,
  onReport
}) {
  const { t } = useLang();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (k) => (e) =>
    setForm({
      ...form,
      [k]:
        e.target.type === "checkbox"
          ? e.target.checked
          : e.target.value
    });

  const run = () => {
    if (
      !form.username.trim() &&
      !form.displayName.trim() &&
      !form.url.trim()
    ) {
      setResult(null);
      setError(t("fadEnterAtLeastOne"));
      return;
    }

    setError("");
    setSaved(false);
    setResult(analyzeAccount(form, t));
  };

  const save = () => {
    // What gets written into the vault: the account and why it looks fake
    const text = [
      `${t("fadHeading")}: ${result.score}/100 (${result.label})`,
      form.displayName,
      form.username,
      form.url,
      form.impersonated && `→ ${form.impersonated}`,
      ...result.indicators.slice(0, 3).map((i) => `• ${i.t}`),
    ]
      .filter(Boolean)
      .join("\n");

    const evidence = {
      text,
      category: "fake_account",
      severity: { low: "low", med: "medium", high: "high" }[result.level],
      platform: platformFromUrl(form.url),
    };

    // A parent page can take over saving; otherwise open the vault, pre-filled
    if (onSaveEvidence) {
      onSaveEvidence(evidence);
      setSaved(true);
    } else {
      navigate("/vault", { state: { prefill: evidence } });
    }
  };

  const groupLabels = {
    Identity: t("fadIdentity"),
    Links: t("fadLinks"),
    Content: t("fadContent"),
    Behavior: t("fadBehavior")
  };

  const coverageLabels = {
    low: t("fadLowCoverage"),
    moderate: t("fadModerateCoverage"),
    higher: t("fadHigherCoverage")
  };

  return (
    <div className="fad">
      <style>{CSS}</style>

      <h2>{t("fadHeading")}</h2>
      <p className="muted">{t("fadIntro")}</p>

      <div className="card">
        {/* <div className="row">
          <button
            className="btn sec"
            onClick={() => {
              setForm(DEMOS.suspicious);
              setResult(null);
              setError("");
            }}
          >
            {t("fadDemoSuspicious")}
          </button>

          <button
            className="btn sec"
            onClick={() => {
              setForm(DEMOS.established);
              setResult(null);
              setError("");
            }}
          >
            {t("fadDemoEstablished")}
          </button>
        </div> */}

        <div className="grid">
          <label>
            {t("fadUsername")}
            <input
              value={form.username}
              onChange={set("username")}
              placeholder="@username"
            />
          </label>

          <label>
            {t("fadProfileUrl")}
            <input
              value={form.url}
              onChange={set("url")}
              placeholder="https://..."
            />
          </label>

          <label>
            {t("fadDisplayName")}
            <input
              value={form.displayName}
              onChange={set("displayName")}
            />
          </label>

          <label>
            {t("fadImpersonated")}
            <input
              value={form.impersonated}
              onChange={set("impersonated")}
            />
          </label>

          <label>
            {t("fadAccountAge")}
            <select value={form.age} onChange={set("age")}>
              <option value="">{t("fadUnknown")}</option>
              <option value="new">{t("fadUnder30Days")}</option>
              <option value="mid">{t("fad30DaysToYear")}</option>
              <option value="old">{t("fadOverYear")}</option>
            </select>
          </label>

          <div>
            <label>{t("fadFollowers")} / {t("fadFollowing")}</label>
            <div className="row">
              <input
                type="number"
                min="0"
                placeholder={t("fadFollowers")}
                value={form.followers}
                onChange={set("followers")}
                style={{ width: "48%" }}
              />

              <input
                type="number"
                min="0"
                placeholder={t("fadFollowing")}
                value={form.following}
                onChange={set("following")}
                style={{ width: "48%" }}
              />
            </div>
          </div>
        </div>

        <label>
          {t("fadBio")}
          <textarea
            rows={2}
            value={form.bio}
            onChange={set("bio")}
          />
        </label>

        <label className="chk">
          <input
            type="checkbox"
            checked={form.photo}
            onChange={set("photo")}
          />
          {t("fadCopiedPhoto")}
        </label>

        <label className="chk">
          <input
            type="checkbox"
            checked={form.repeated}
            onChange={set("repeated")}
          />
          {t("fadRepeatedMessages")}
        </label>

        <label>
          {t("fadProfileScreenshot")}{" "}
          <small>({t("fadNotAnalyzed")})</small>
          <input type="file" disabled />
        </label>

        <button className="btn" onClick={run}>
          {t("fadAnalyze")}
        </button>

        {error && (
          <p role="alert" className="err">
            {error}
          </p>
        )}
      </div>

      {result && (
        <div className="card" aria-live="polite">
          <div style={{ textAlign: "center" }}>
            <Gauge
              score={result.score}
              level={result.level}
              t={t}
            />
            <br />
            <span
              className={`pill ${result.level}`}
              style={{ fontSize: 14 }}
            >
              {result.label}
            </span>
          </div>

          <div className="grid" style={{ marginTop: 14 }}>
            {Object.entries(result.groups).map(([k, v]) => (
              <div key={k}>
                <small>
                  {groupLabels[k]} ({t("fadSignals")}) (+{v})
                </small>
                <Bar pct={(v / 40) * 100} />
              </div>
            ))}
          </div>

          <h3 style={{ marginTop: 16 }}>
            {t("fadWhyFlagged")}
          </h3>

          {result.indicators.length === 0 && (
            <p>{t("fadNoFlags")}</p>
          )}

          {result.indicators.map((x, i) => {
            const [labelKey, cls] = sev(x.p);

            return (
              <div
                key={`${x.g}-${i}`}
                className={`sig ${cls}`}
              >
                <b>{x.t}</b>{" "}
                <span className="pill">
                  {t(labelKey)} · +{x.p}
                </span>{" "}
                <span className="pill">
                  {groupLabels[x.g]}
                </span>
                <br />
                {x.why}
                <br />
                <small>
                  <b>{t("fadToCheck")}</b> {x.confirm}
                </small>
              </div>
            );
          })}

          {result.good.length > 0 && (
            <>
              <h3>{t("fadReassuringSigns")}</h3>
              {result.good.map((g, i) => (
                <div key={i} className="sig s1">
                  ✔ {g}
                </div>
              ))}
            </>
          )}

          <div className="box">
            <h3>
              {t("fadInputCompleteness")}: {result.completeness}%
              {" "}({coverageLabels[result.coverage]} {t("fadCoverage")})
            </h3>

            <Bar pct={result.completeness} />

            <p>
              <small>{t("fadCoverageExplanation")}</small>
            </p>

            {result.na.length > 0 ? (
              <p>
                <b>{t("fadNotAssessed")}</b>{" "}
                {result.na.join(", ")}
              </p>
            ) : (
              <p>
                <b>{t("fadAllFieldsProvided")}</b>
              </p>
            )}
          </div>

          <h3>{t("fadRecommendedActions")}</h3>
          <p>{t("fadSafetyAdvice")}</p>

          <p>
            <small>{t("fadRiskDisclaimer")}</small>
          </p>

          <div className="row">
            <button
              className="btn"
              onClick={save}
              disabled={saved}
            >
              {saved ? `✔ ${t("fadSaved")}` : t("fadSaveEvidence")}
            </button>

        
          </div>

        </div>
      )}
    </div>
  );
}

const CSS = `
.fad{--p:#A64E3B;--dp:#7F3D30;--lav:#FBEAE3;--tx:#3B2A25;--card:#fff;--bd:#F0DDD4;--pk:#EFBCAB;--ok:#16A37A;--wn:#E9A23B;--bad:#D14B6A;color:var(--tx);font:15px/1.55 "Nunito","Noto Sans Ethiopic",system-ui,sans-serif;max-width:900px;margin:0 auto;padding:16px}
.fad *{box-sizing:border-box}.fad h2,.fad h3{margin:0 0 .5rem}.muted{opacity:.8;margin-top:0}
.fad .card{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:18px;margin-bottom:16px;box-shadow:0 2px 14px rgba(120,72,52,.08)}
.fad .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.fad .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
.fad label{display:block;font-size:13px;font-weight:600}.fad .chk{display:flex;gap:8px;align-items:center;font-weight:400;margin:6px 0}
.fad input:not([type=checkbox]),.fad select,.fad textarea{width:100%;padding:10px;border:1px solid var(--bd);border-radius:10px;font:inherit;margin:4px 0 10px;background:#FFFCFA;color:var(--tx)}
.fad .btn{background:var(--p);color:#fff;border:0;border-radius:12px;padding:10px 16px;font:inherit;font-weight:600;cursor:pointer}.fad .btn.sec{background:var(--lav);color:var(--dp)}.fad .btn:disabled{opacity:.6;cursor:default}
.fad .pill{display:inline-block;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700;background:var(--lav);color:var(--dp)}
.fad .low{background:#D6F5EA;color:#0B6B4E}.fad .med{background:#FCEBCB;color:#8A5A0B}.fad .high{background:#FBD5DF;color:#9B2243}
.fad .note{font-size:12.5px;border-left:3px solid var(--pk);padding-left:10px;margin:10px 0}.fad .err{color:var(--bad);font-weight:600}
.fad .bar{height:10px;border-radius:9px;background:var(--lav);overflow:hidden}.fad .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--p),var(--pk))}
.fad .sig{border-left:4px solid var(--p);padding:8px 12px;margin:8px 0;background:var(--lav);border-radius:10px}.fad .s3{border-color:var(--bad)}.fad .s2{border-color:var(--wn)}.fad .s1{border-color:var(--ok)}
.fad .box{border:1px dashed var(--bd);border-radius:14px;padding:12px;margin:12px 0}
`;
