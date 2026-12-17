"use client";

import { createElement, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import library from "./media.json";
import "./base.css";
import "./layout.css";
import "./responsive.css";

const CART_MAX_QUANTITY = 99;
type Block = {
  tag:
    | "section"
    | "div"
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "p"
    | "span"
    | "button"
    | "input"
    | "form"
    | "label"
    | "a";
  kind: string;
  variant?: string;
  effect?: string;
  decorative?: boolean;
  text?: string;
  children?: Block[];
  label?: string;
  placeholder?: string;
  answer?: string;
  product?: string;
  index?: number;
  media?: string;
  to?: string;
};
type Props = { page: string; lang: "en" | "zh" | "ja"; blocks: Block[]; files: Record<string, string> };
type Asset = {
  src?: string;
  contain?: boolean;
  poster?: string;
  variants?: Record<string, string>;
  slides?: string[];
};
const defaults: Record<string, Asset> = library;

function PhotoStrip({ slides, lang, title }: { slides: string[]; lang: Props["lang"]; title: string }) {
  const [active, setActive] = useState(0);
  const labels = {
    zh: ["上一張", "下一張"],
    ja: ["前の画像", "次の画像"],
    en: ["Previous image", "Next image"],
  }[lang];
  return (
    <>
      <Image fill unoptimized src={slides[active]} alt={title + " " + (active + 1)} />
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          data-slide={i}
          aria-label={label}
          onClick={() => setActive((active + (i ? 1 : -1) + slides.length) % slides.length)}
        >
          {i ? "→" : "←"}
        </button>
      ))}
      <span data-layout="count" aria-live="polite">
        {active + 1} / {slides.length}
      </span>
    </>
  );
}

const kids = new Set(["tablet", "toy", "print"]);
function visible(product: string, filter: number) {
  return filter === 0 || (filter === 1 && kids.has(product)) || (filter === 2 && !kids.has(product));
}

export default function Catalog({ page, lang, blocks, files }: Props) {
  const zh = lang === "zh";
  const ja = lang === "ja";
  const [filter, setFilter] = useState(page === "friends" ? 3 : 0);
  const [thumb, setThumb] = useState(0);
  const [selection, setSelection] = useState(0);
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(0);

  const [optionName, setOptionName] = useState("");
  const [galleryBackground, setGalleryBackground] = useState("");

  const prefix = "/" + (zh ? "zh-hant" : lang);

  function render(b: Block, key: number, context = { faq: -1, product: page }): ReactNode {
    const { kind, index = 0 } = b;
    if (kind === "row" && !visible(b.product!, filter)) return null;
    if (kind === "accessoriesGrid" && filter !== 3) return null;
    const id = b.product ?? context.product;
    const faq = kind === "faqItem" ? index : context.faq;
    const expanded = faq === open;
    const media = kind === "mainImage" ? b.media?.replace(/1$/, String(thumb + 1)) : b.media;
    // A named replacement always wins, including a video replacing a temporary photo strip.
    const asset = media && !files[media] ? defaults[media] : undefined;
    const selected = asset?.variants?.[optionName];
    const source = media ? (files[media] ?? selected ?? asset?.src) : undefined;
    const props = {
      "data-kind": kind,
      "data-layout": b.variant ?? kind,
      "data-effect": b.effect,
      "data-asset": media,
      "data-fit": asset ? (asset.contain ? "contain" : "cover") : undefined,
      "data-strip": asset?.slides ? page : undefined,
      "aria-hidden": b.decorative || undefined,
      style: kind === "mainImage" && galleryBackground ? { backgroundImage: galleryBackground } : undefined,
      "aria-label": b.label,
    };
    let value: ReactNode = b.text;
    if (kind === "units") value = qty;
    if (kind === "sign") value = expanded ? "–" : "+";
    if (kind === "count") value = thumb + 1 + " / 4";
    if (kind === "brief" && b.text?.includes("-G01")) value = b.text.replace("-G01", "-G0" + (thumb + 1));
    if (kind === "variantLabel" && optionName) value = b.text?.replace(/(: |：).+$/, "$1" + optionName);
    const children = b.children?.map((part, i) => render(part, i, { faq, product: id }));
    let body: ReactNode = (
      <>
        {value}
        {children}
      </>
    );
    if (asset?.slides) {
      body = <PhotoStrip slides={asset.slides} lang={lang} title={page} />;
    } else if (media && source) {
      body = (
        <>
          {kind === "video" ? (
            <video
              key={source}
              controls
              playsInline
              preload="metadata"
              poster={asset?.poster}
              src={source}
              aria-label={page}
            />
          ) : (
            <Image
              unoptimized
              fill
              src={source}
              loading={kind === "mainImage" ? "eager" : "lazy"}
              alt={kind === "thumbnail" ? "" : id + " · " + media}
            />
          )}
          {kind === "mainImage" && <span data-layout="count">{thumb + 1} / 4</span>}
        </>
      );
    }
    if (kind === "faqItem")
      return (
        <div key={key} {...props}>
          {body}
          <p id={"answer-" + index} data-layout="answer" hidden={!expanded}>
            {b.answer}
          </p>
        </div>
      );
    if (kind === "form")
      return (
        <div key={key} {...props}>
          {body}
        </div>
      );
    if (kind === "emailLabel") return null;
    if (kind === "email")
      return <input key={key} {...props} disabled type="email" placeholder={b.placeholder} />;
    if (kind === "join")
      return (
        <button key={key} {...props} type="button" disabled>
          {value}
        </button>
      );
    if (kind === "consent")
      return (
        <p key={key} {...props}>
          {ja
            ? "プレビューでは登録できません。"
            : zh
              ? "預覽版暫不開放登記。"
              : "Registration is disabled in this preview."}
        </p>
      );
    if (kind === "vip")
      return (
        <a key={key} {...props} href={b.to} target="_blank" rel="noopener noreferrer">
          {body}
        </a>
      );
    const dest = kind === "compareRow" ? id : b.to;
    if (dest !== undefined) {
      const url = dest.startsWith("/") ? dest : "/products" + (dest ? "/" + dest : "");
      return (
        <Link
          key={key}
          {...props}
          href={(dest.startsWith("/") ? "https://www.lumiq.studio" : "") + prefix + url}
          prefetch={false}
        >
          {body}
        </Link>
      );
    }
    if (kind === "filter")
      return (
        <button key={key} {...props} aria-pressed={filter === index} onClick={() => setFilter(index)}>
          {body}
        </button>
      );
    if (kind === "thumbnail")
      return (
        <button
          key={key}
          {...props}
          aria-pressed={thumb === index}
          onClick={(e) => {
            setThumb(index);
            setGalleryBackground(getComputedStyle(e.currentTarget).backgroundImage);
          }}
        >
          {body}
        </button>
      );
    if (kind === "variant")
      return (
        <button
          key={key}
          {...props}
          aria-pressed={selection === index}
          onClick={() => {
            setSelection(index);
            setOptionName(b.label ?? "");
            if (page === "toy") {
              // KABI and BRAVE share the first gallery slot with LUMI.
              setThumb([0, 2, 1, 0, 0, 3][index]);
              setGalleryBackground("");
            } else if (page === "nest") {
              setThumb(index);
              setGalleryBackground("");
            }
          }}
        >
          {body}
        </button>
      );
    if (kind === "minus" || kind === "plus") {
      const minus = kind === "minus";
      return (
        <button
          key={key}
          {...props}
          disabled={minus ? qty === 1 : qty === CART_MAX_QUANTITY}
          aria-label={
            minus
              ? zh
                ? "減少數量"
                : ja
                  ? "数量を減らす"
                  : "Decrease quantity"
              : zh
                ? "增加數量"
                : ja
                  ? "数量を増やす"
                  : "Increase quantity"
          }
          onClick={() => setQty((q) => q + (minus ? -1 : 1))}
        >
          {body}
        </button>
      );
    }
    // The artboard uses preview prices and an unavailable pre-launch button. Never submit these as orders.
    if (kind === "add")
      return (
        <button key={key} {...props} disabled>
          {body}
        </button>
      );
    if (kind === "question")
      return (
        <button
          key={key}
          {...props}
          aria-expanded={expanded}
          aria-controls={"answer-" + faq}
          onClick={() => setOpen(expanded ? -1 : faq)}
        >
          {body}
        </button>
      );
    return createElement(b.tag, { ...props, key }, body);
  }

  return (
    <main className="lq-catalog" lang={zh ? "zh-Hant" : lang} data-page={page}>
      {blocks.map((block, i) => render(block, i))}
    </main>
  );
}
