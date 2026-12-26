"use client";

import * as React from "react";
import { AnimatePresence, motion, type Transition } from "motion/react";

import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Self-contained Tooltip primitives                                         */
/* -------------------------------------------------------------------------- */

export type TooltipSide = "top" | "bottom" | "left" | "right";

interface TooltipProviderContextValue {
  openDelay: number;
  closeDelay: number;
}

const TooltipProviderContext = React.createContext<TooltipProviderContextValue>({
  openDelay: 0,
  closeDelay: 0,
});

export interface TooltipProviderProps {
  children: React.ReactNode;
  openDelay?: number;
  closeDelay?: number;
}

function TooltipProvider({
  children,
  openDelay = 0,
  closeDelay = 0,
}: TooltipProviderProps) {
  const value = React.useMemo(
    () => ({ openDelay, closeDelay }),
    [openDelay, closeDelay]
  );

  return (
    <TooltipProviderContext.Provider value={value}>
      {children}
    </TooltipProviderContext.Provider>
  );
}

interface TooltipContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  side: TooltipSide;
  sideOffset: number;
  tooltipId: string;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

export interface TooltipProps {
  children: React.ReactNode;
  side?: TooltipSide;
  sideOffset?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function Tooltip({
  children,
  side = "top",
  sideOffset = 14,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: TooltipProps) {
  const { openDelay, closeDelay } = React.useContext(TooltipProviderContext);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const openTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = React.useId();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const clearTimers = React.useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      clearTimers();
      const apply = () => {
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      };

      const delay = next ? openDelay : closeDelay;
      if (delay > 0) {
        if (next) openTimerRef.current = setTimeout(apply, delay);
        else closeTimerRef.current = setTimeout(apply, delay);
      } else {
        apply();
      }
    },
    [clearTimers, closeDelay, isControlled, onOpenChange, openDelay]
  );

  const value = React.useMemo<TooltipContextValue>(
    () => ({ open, setOpen, side, sideOffset, tooltipId }),
    [open, setOpen, side, sideOffset, tooltipId]
  );

  return (
    <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>
  );
}

export interface TooltipTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

function TooltipTrigger({
  children,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TooltipTriggerProps) {
  const ctx = React.useContext(TooltipContext);

  return (
    <div
      data-slot="tooltip-trigger"
      aria-describedby={ctx?.open ? ctx.tooltipId : undefined}
      className={cn("relative inline-flex items-center justify-center", className)}
      onPointerEnter={(e) => {
        ctx?.setOpen(true);
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        ctx?.setOpen(false);
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        ctx?.setOpen(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        ctx?.setOpen(false);
        onBlur?.(e);
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TooltipContentProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof motion.div>,
    "children"
  > {
  children: React.ReactNode;
  side?: TooltipSide;
  sideOffset?: number;
}

function getTooltipPlacement(side: TooltipSide, sideOffset: number) {
  switch (side) {
    case "bottom":
      return {
        className: "left-1/2 top-full -translate-x-1/2",
        style: { marginTop: `${sideOffset}px` },
        initial: { opacity: 0, y: -6, scale: 0.92 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -4, scale: 0.94 },
      };
    case "left":
      return {
        className: "right-full top-1/2 -translate-y-1/2",
        style: { marginRight: `${sideOffset}px` },
        initial: { opacity: 0, x: 6, scale: 0.92 },
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, x: 4, scale: 0.94 },
      };
    case "right":
      return {
        className: "left-full top-1/2 -translate-y-1/2",
        style: { marginLeft: `${sideOffset}px` },
        initial: { opacity: 0, x: -6, scale: 0.92 },
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, x: -4, scale: 0.94 },
      };
    case "top":
    default:
      return {
        className: "bottom-full left-1/2 -translate-x-1/2",
        style: { marginBottom: `${sideOffset}px` },
        initial: { opacity: 0, y: 6, scale: 0.92 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 4, scale: 0.94 },
      };
  }
}

function TooltipContent({
  children,
  className,
  side: sideOverride,
  sideOffset: sideOffsetOverride,
  style,
  ...props
}: TooltipContentProps) {
  const ctx = React.useContext(TooltipContext);
  const side = sideOverride ?? ctx?.side ?? "top";
  const sideOffset = sideOffsetOverride ?? ctx?.sideOffset ?? 14;
  const placement = getTooltipPlacement(side, sideOffset);

  return (
    <AnimatePresence>
      {ctx?.open && (
        <motion.div
          id={ctx.tooltipId}
          role="tooltip"
          data-slot="tooltip-content"
          initial={placement.initial}
          animate={placement.animate}
          exit={placement.exit}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className={cn(
            "pointer-events-none absolute z-50 whitespace-nowrap rounded-full border border-white/15 bg-zinc-950/95 px-3 py-1 text-xs font-medium tracking-[-0.01em] text-white shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65)]",
            placement.className,
            className
          )}
          style={{ ...placement.style, ...style }}
          {...props}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  Self-contained Avatar primitives                                          */
/* -------------------------------------------------------------------------- */

interface AvatarContextValue {
  hasError: boolean;
  isLoaded: boolean;
  setHasError: (val: boolean) => void;
  setIsLoaded: (val: boolean) => void;
}

const AvatarContext = React.createContext<AvatarContextValue | null>(null);

export interface AvatarProps extends React.ComponentProps<"span"> {
  children?: React.ReactNode;
}

function Avatar({ className, children, ...props }: AvatarProps) {
  const [hasError, setHasError] = React.useState(false);
  const [isLoaded, setIsLoaded] = React.useState(false);

  const value = React.useMemo<AvatarContextValue>(
    () => ({ hasError, isLoaded, setHasError, setIsLoaded }),
    [hasError, isLoaded]
  );

  return (
    <AvatarContext.Provider value={value}>
      <span
        data-slot="avatar"
        className={cn(
          "relative inline-flex size-10 shrink-0 select-none items-center justify-center rounded-full bg-zinc-800",
          className
        )}
        {...props}
      >
        {children}
      </span>
    </AvatarContext.Provider>
  );
}

export interface AvatarImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
}

function AvatarImage({
  className,
  src,
  alt = "",
  onLoad,
  onError,
  ...props
}: AvatarImageProps) {
  const ctx = React.useContext(AvatarContext);
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  React.useEffect(() => {
    ctx?.setHasError(false);
    if (!src) {
      ctx?.setIsLoaded(false);
      return;
    }
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx?.setIsLoaded(true);
    } else {
      ctx?.setIsLoaded(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  if (!src || ctx?.hasError) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      data-slot="avatar-image"
      src={src}
      alt={alt}
      onLoad={(e) => {
        ctx?.setIsLoaded(true);
        ctx?.setHasError(false);
        onLoad?.(e);
      }}
      onError={(e) => {
        ctx?.setHasError(true);
        ctx?.setIsLoaded(false);
        onError?.(e);
      }}
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        !ctx?.isLoaded && "opacity-0",
        className
      )}
      {...props}
    />
  );
}

export interface AvatarFallbackProps extends React.ComponentProps<"span"> {
  children?: React.ReactNode;
}

function AvatarFallback({
  className,
  children,
  ...props
}: AvatarFallbackProps) {
  const ctx = React.useContext(AvatarContext);

  if (ctx?.isLoaded && !ctx?.hasError) return null;

  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-200",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Avatar Group                                                              */
/* -------------------------------------------------------------------------- */

type AvatarContainerProps = TooltipProps & {
  children: React.ReactNode;
  zIndex: number;
  transition: Transition;
  translate: string | number;
};

function AvatarContainer({
  children,
  zIndex,
  transition,
  translate,
  ...props
}: AvatarContainerProps) {
  const [active, setActive] = React.useState(false);

  return (
    <Tooltip
      {...props}
      onOpenChange={(open) => {
        setActive(open);
        props.onOpenChange?.(open);
      }}
    >
      <TooltipTrigger className="outline-none" style={{ zIndex: active ? 50 : zIndex }}>
        <motion.div
          data-slot="avatar-container"
          initial="initial"
          whileHover="hover"
          whileTap="hover"
          animate={active ? "hover" : "initial"}
          className="relative"
        >
          <motion.div
            variants={{
              initial: { y: 0 },
              hover: { y: translate },
            }}
            transition={transition}
          >
            {children}
          </motion.div>
        </motion.div>
      </TooltipTrigger>
    </Tooltip>
  );
}

type AvatarGroupTooltipProps = TooltipContentProps;

function AvatarGroupTooltip(props: AvatarGroupTooltipProps) {
  return <TooltipContent {...props} />;
}

type AvatarGroupProps = Omit<React.ComponentProps<"div">, "translate"> & {
  children: React.ReactElement[] | React.ReactNode;
  transition?: Transition;
  invertOverlap?: boolean;
  translate?: string | number;
  tooltipProps?: Omit<TooltipProps, "children">;
};

function AvatarGroup({
  ref,
  children,
  className,
  transition = { type: "spring", stiffness: 300, damping: 17 },
  invertOverlap = false,
  translate = "-30%",
  tooltipProps = { side: "top", sideOffset: 16 },
  ...props
}: AvatarGroupProps) {
  const items = React.Children.toArray(children);

  return (
    <TooltipProvider openDelay={0} closeDelay={0}>
      <div
        ref={ref}
        data-slot="avatar-group"
        className={cn("flex h-12 flex-row items-center -space-x-3", className)}
        {...props}
      >
        {items.map((child, index) => (
          <AvatarContainer
            key={React.isValidElement(child) && child.key != null ? child.key : index}
            zIndex={invertOverlap ? items.length - index : index}
            transition={transition}
            translate={translate}
            {...tooltipProps}
          >
            {child}
          </AvatarContainer>
        ))}
      </div>
    </TooltipProvider>
  );
}

/* -------------------------------------------------------------------------- */
/*  Demo items                                                                */
/* -------------------------------------------------------------------------- */

export interface AvatarGroupDemoItem {
  src: string;
  fallback: string;
  tooltip: string;
  role: string;
}

export const AVATAR_GROUP_DEMO_ITEMS: AvatarGroupDemoItem[] = [
  {
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80",
    fallback: "ML",
    tooltip: "Maya Lin",
    role: "Design Lead",
  },
  {
    src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
    fallback: "DM",
    tooltip: "Devon Brooks",
    role: "Staff Engineer",
  },
  {
    src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
    fallback: "NR",
    tooltip: "Noah Rivera",
    role: "Motion Designer",
  },
  {
    src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
    fallback: "SC",
    tooltip: "Sofia Chen",
    role: "Product Manager",
  },
  {
    src: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80",
    fallback: "KA",
    tooltip: "Kira Adams",
    role: "Frontend Architect",
  },
];

export {
  AvatarGroup,
  AvatarGroupTooltip,
  Avatar,
  AvatarImage,
  AvatarFallback,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  type AvatarGroupProps,
  type AvatarGroupTooltipProps,
};

export default AvatarGroup;
