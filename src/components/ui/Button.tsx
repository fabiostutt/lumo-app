"use client";

import React from "react";

type ButtonVariant = "Primary" | "Secondary" | "Tertiary" | "Outline";
type ButtonSize = "Large" | "Medium" | "Small";
type ButtonTone = "default" | "Danger" | "Destructive";

type ButtonProps = {
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: ButtonTone;
  disabled?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  fullWidth?: boolean;
};

const sizeTokens = {
  Large: { height: 56, px: 16, radius: 16, fontSize: 20, fontWeight: 500, letterSpacing: "-0.4px" },
  Medium: { height: 48, px: 16, radius: 12, fontSize: 18, fontWeight: 600, letterSpacing: "0px" },
  Small: { height: 40, px: 12, radius: 8, fontSize: 18, fontWeight: 600, letterSpacing: "0px" },
};

// Valores em hex puro (sem var(--token,...)) são estados (hover/active/disabled
// de variantes não-Primary) para os quais nenhum token existente no código
// tem o mesmo valor — não inventamos nome de token sem confirmar no Figma.
const variantTokens: Record<
  ButtonVariant,
  Record<
    ButtonTone,
    {
      bg: string;
      color: string;
      hoverBg: string;
      hoverColor?: string;
      activeBg: string;
      activeColor?: string;
      disabledBg: string;
      disabledColor: string;
      border?: string;
      hoverBorder?: string;
      activeBorder?: string;
      disabledBorder?: string;
    }
  >
> = {
  Primary: {
    default: { bg: "var(--button-primary-surface-enabled,#212121)", color: "var(--button-primary-content-enabled,#fafafa)", hoverBg: "#616161", activeBg: "#616161", disabledBg: "var(--button-primary-surface-disabled,#eee)", disabledColor: "var(--button-primary-content-disabled,#9e9e9e)" },
    Danger: { bg: "var(--feedback-danger-strong,#991515)", color: "var(--feedback-danger-subtlest,#fbe8e8)", hoverBg: "var(--feedback-danger-strongest,#610d0d)", activeBg: "var(--feedback-danger-subtlest,#fbe8e8)", activeColor: "var(--feedback-danger-strongest,#610d0d)", disabledBg: "var(--feedback-danger-subtlest,#fbe8e8)", disabledColor: "var(--feedback-danger-strongest,#610d0d)" },
    Destructive: { bg: "var(--button-primary-surface-enabled,#212121)", color: "var(--button-primary-content-enabled,#fafafa)", hoverBg: "#616161", activeBg: "#616161", disabledBg: "var(--button-primary-surface-disabled,#eee)", disabledColor: "var(--button-primary-content-disabled,#9e9e9e)" },
  },
  Secondary: {
    default: { bg: "var(--button-secondary-surface-enabled,#fafafa)", color: "var(--button-secondary-content-enabled,#212121)", hoverBg: "#eeeeee", activeBg: "#eeeeee", disabledBg: "#9e9e9e", disabledColor: "#616161" },
    Danger: { bg: "var(--button-secondary-surface-enabled,#fafafa)", color: "var(--button-secondary-content-enabled,#212121)", hoverBg: "#eeeeee", activeBg: "#eeeeee", disabledBg: "#9e9e9e", disabledColor: "#616161" },
    Destructive: { bg: "var(--button-secondary-surface-enabled,#fafafa)", color: "var(--button-secondary-content-enabled,#212121)", hoverBg: "#eeeeee", activeBg: "#eeeeee", disabledBg: "#9e9e9e", disabledColor: "#616161" },
  },
  Tertiary: {
    default: { bg: "var(--button-tertiary-surface-enabled,#eee)", color: "var(--button-tertiary-content-enabled,#212121)", hoverBg: "#e0e0e0", activeBg: "#bdbdbd", disabledBg: "#fafafa", disabledColor: "#9e9e9e" },
    Danger: { bg: "var(--button-tertiary-surface-enabled,#eee)", color: "var(--button-tertiary-content-enabled,#212121)", hoverBg: "#e0e0e0", activeBg: "#bdbdbd", disabledBg: "#fafafa", disabledColor: "#9e9e9e" },
    // Esta combinação (Tertiary + Destructive) é visualmente o "Button/Danger
    // Secondary" do Figma (branco, borda #ee9e9e, texto #d71d1d), documentado
    // no CLAUDE.md como existente mas sem uso no código até então.
    Destructive: { bg: "var(--button-danger-secondary-surface-enabled,#fff)", color: "var(--button-danger-secondary-content-enabled,#d71d1d)", border: "1px solid var(--button-danger-secondary-border,#ee9e9e)", hoverBg: "#ffffff", hoverBorder: "1px solid #d71d1d", activeBg: "var(--feedback-danger-subtlest,#fbe8e8)", activeBorder: "1px solid #d71d1d", disabledBg: "#ffffff", disabledColor: "#ee9e9e", disabledBorder: "1px solid #ee9e9e" },
  },
  Outline: {
    default: { bg: "var(--button-outline-surface-enabled,#fafafa)", color: "var(--button-outline-content-enabled,#212121)", border: "1px solid var(--button-outline-border,#757575)", hoverBg: "var(--button-outline-surface-enabled,#fafafa)", activeBg: "#eeeeee", disabledBg: "var(--button-outline-surface-enabled,#fafafa)", disabledColor: "#9e9e9e", disabledBorder: "1px solid #bdbdbd" },
    Danger: { bg: "var(--button-outline-surface-enabled,#fafafa)", color: "var(--button-outline-content-enabled,#212121)", border: "1px solid var(--button-outline-border,#757575)", hoverBg: "var(--button-outline-surface-enabled,#fafafa)", activeBg: "#eeeeee", disabledBg: "var(--button-outline-surface-enabled,#fafafa)", disabledColor: "#9e9e9e", disabledBorder: "1px solid #bdbdbd" },
    Destructive: { bg: "var(--button-outline-surface-enabled,#fafafa)", color: "var(--button-outline-content-enabled,#212121)", border: "1px solid var(--button-outline-border,#757575)", hoverBg: "var(--button-outline-surface-enabled,#fafafa)", activeBg: "#eeeeee", disabledBg: "var(--button-outline-surface-enabled,#fafafa)", disabledColor: "#9e9e9e", disabledBorder: "1px solid #bdbdbd" },
  },
};

export function Button({
  label = "Label",
  variant = "Primary",
  size = "Large",
  tone = "default",
  disabled = false,
  leadingIcon,
  trailingIcon,
  onClick,
  className = "",
  fullWidth = false,
}: ButtonProps) {
  const s = sizeTokens[size];
  const v = variantTokens[variant][tone];

  const style: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: s.height,
    paddingLeft: s.px,
    paddingRight: s.px,
    borderRadius: s.radius,
    fontSize: s.fontSize,
    fontWeight: s.fontWeight,
    fontFamily: "Inter, sans-serif",
    letterSpacing: s.letterSpacing,
    lineHeight: "24px",
    whiteSpace: "nowrap",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.6 : 1,
    background: disabled ? v.disabledBg : v.bg,
    color: disabled ? v.disabledColor : v.color,
    border: disabled ? v.disabledBorder || "none" : v.border || "none",
    width: fullWidth ? "100%" : undefined,
    transition: "background 0.15s, color 0.15s, border 0.15s",
    outline: "none",
  };

  return (
    <button
      style={style}
      disabled={disabled}
      onClick={onClick}
      className={className}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = v.hoverBg;
        if (v.hoverBorder) e.currentTarget.style.border = v.hoverBorder;
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = v.bg;
        e.currentTarget.style.border = v.border || "none";
      }}
      onMouseDown={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = v.activeBg;
        if (v.activeColor) e.currentTarget.style.color = v.activeColor;
        if (v.activeBorder) e.currentTarget.style.border = v.activeBorder;
      }}
      onMouseUp={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = v.hoverBg;
        e.currentTarget.style.color = v.color;
      }}
    >
      {leadingIcon && (
        <span style={{ width: 24, height: 24, flexShrink: 0, display: "flex" }}>{leadingIcon}</span>
      )}
      <span>{label}</span>
      {trailingIcon && (
        <span style={{ width: 24, height: 24, flexShrink: 0, display: "flex" }}>{trailingIcon}</span>
      )}
    </button>
  );
}

export default Button;
