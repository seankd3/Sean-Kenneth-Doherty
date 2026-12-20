/**
 * The site's one icon set (Phosphor, regular weight). Pages import icons from
 * here only, so the set, weight and default size stay the same everywhere.
 * Icons are decorative by default; give the control around them a label.
 * Size 16 sits with small text, 20 with body text or alone in a button.
 */
import type { ComponentType } from 'react';
import type { IconProps } from '@phosphor-icons/react';
import {
  CaretDown as PhCaretDown,
  CaretLeft as PhCaretLeft,
  CaretRight as PhCaretRight,
  CaretUp as PhCaretUp,
  Check as PhCheck,
  Copy as PhCopy,
  DownloadSimple as PhDownload,
  Envelope as PhEnvelope,
  GameController as PhGameController,
  GithubLogo as PhGithubLogo,
  Globe as PhGlobe,
  InstagramLogo as PhInstagramLogo,
  List as PhList,
  MapPin as PhMapPin,
  Minus as PhMinus,
  Package as PhPackage,
  Phone as PhPhone,
  Plus as PhPlus,
  Star as PhStar,
  WarningCircle as PhWarningCircle,
  X as PhX,
  XLogo as PhXLogo,
} from '@phosphor-icons/react/dist/ssr';

export type { IconProps };

function icon(Glyph: ComponentType<IconProps>, name: string) {
  function Icon({ size = 16, weight = 'regular', ...props }: IconProps) {
    return <Glyph size={size} weight={weight} aria-hidden focusable={false} {...props} />;
  }
  Icon.displayName = name;
  return Icon;
}

export const CaretDown = icon(PhCaretDown, 'CaretDown');
export const CaretLeft = icon(PhCaretLeft, 'CaretLeft');
export const CaretRight = icon(PhCaretRight, 'CaretRight');
export const CaretUp = icon(PhCaretUp, 'CaretUp');
export const Check = icon(PhCheck, 'Check');
export const Close = icon(PhX, 'Close');
export const Copy = icon(PhCopy, 'Copy');
export const Download = icon(PhDownload, 'Download');
export const Email = icon(PhEnvelope, 'Email');
export const Game = icon(PhGameController, 'Game');
export const GitHub = icon(PhGithubLogo, 'GitHub');
export const Globe = icon(PhGlobe, 'Globe');
export const Instagram = icon(PhInstagramLogo, 'Instagram');
export const Location = icon(PhMapPin, 'Location');
export const Menu = icon(PhList, 'Menu');
export const Minus = icon(PhMinus, 'Minus');
export const Package = icon(PhPackage, 'Package');
export const Phone = icon(PhPhone, 'Phone');
export const Plus = icon(PhPlus, 'Plus');
export const Star = icon(PhStar, 'Star');
export const Warning = icon(PhWarningCircle, 'Warning');
export const XSocial = icon(PhXLogo, 'XSocial');
