import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function BaseIcon({ size = 16, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="5" fill="#171715" />
      <rect x="4.5" y="5" width="4.5" height="14" rx="1" fill="#FCFBF8" />
      <rect x="10.75" y="5" width="8.75" height="6" rx="1" fill="#2A7B5C" />
      <rect x="10.75" y="13" width="6" height="6" rx="1" fill="#CFC9BC" />
    </svg>
  );
}

export function BoardIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="2" y="2.5" width="3.5" height="11" rx="0.75" />
      <rect x="6.75" y="2.5" width="3.5" height="7.5" rx="0.75" />
      <rect x="11.5" y="2.5" width="2.5" height="9.5" rx="0.75" />
    </BaseIcon>
  );
}

export function BacklogIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M2.5 4h11" />
      <path d="M2.5 8h11" />
      <path d="M2.5 12h7.5" />
    </BaseIcon>
  );
}

export function RepoIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="4.5" cy="4" r="1.75" />
      <circle cx="4.5" cy="12" r="1.75" />
      <circle cx="11.5" cy="6" r="1.75" />
      <path d="M4.5 5.75v4.5" />
      <path d="M11.5 7.75c0 2.25-1.5 3.25-5.25 3.25" />
    </BaseIcon>
  );
}

export function MilestoneIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 14V2.5" />
      <path d="M3 3h8.5l-1.75 2.75L11.5 8.5H3" />
    </BaseIcon>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M10 3.5L5.5 8l4.5 4.5" />
    </BaseIcon>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3.5 8h9" />
      <path d="M9 4.5L12.5 8 9 11.5" />
    </BaseIcon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 3.25v9.5" />
      <path d="M3.25 8h9.5" />
    </BaseIcon>
  );
}

export function CommitIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="8" cy="8" r="2.25" />
      <path d="M2 8h3.75" />
      <path d="M10.25 8H14" />
    </BaseIcon>
  );
}

export function PullRequestIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="4.5" cy="4" r="1.5" />
      <circle cx="4.5" cy="12" r="1.5" />
      <circle cx="11.5" cy="12" r="1.5" />
      <path d="M4.5 5.5v5" />
      <path d="M8.5 4h1.5a1.5 1.5 0 0 1 1.5 1.5v5" />
      <path d="M9.75 2.75L8.25 4l1.5 1.25" />
    </BaseIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3.25 8.5l3 3 6.5-7" />
    </BaseIcon>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 2.25L14 13H2L8 2.25Z" />
      <path d="M8 6.5v3" />
      <path d="M8 11.25h.01" />
    </BaseIcon>
  );
}

export function LogoutIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 2.75H3.5a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1H6" />
      <path d="M10.5 5.25L13.25 8l-2.75 2.75" />
      <path d="M13 8H6.5" />
    </BaseIcon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4.5 6.25L8 9.75l3.5-3.5" />
    </BaseIcon>
  );
}
