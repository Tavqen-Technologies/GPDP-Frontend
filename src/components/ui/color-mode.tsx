import type { IconButtonProps, SpanProps } from '@chakra-ui/react';
import { IconButton, Span } from '@chakra-ui/react';
import * as React from 'react';
import { LuMoon, LuSun } from 'react-icons/lu';

export type ColorMode = 'light' | 'dark';

export interface ColorModeProviderProps {
  children?: React.ReactNode;
  defaultTheme?: ColorMode;
}

export interface UseColorModeReturn {
  colorMode: ColorMode;
  setColorMode: (colorMode: ColorMode) => void;
  toggleColorMode: () => void;
}

const ColorModeContext = React.createContext<UseColorModeReturn>({
  colorMode: 'light',
  setColorMode: () => undefined,
  toggleColorMode: () => undefined,
});

export function ColorModeProvider({
  children,
  defaultTheme = 'light',
}: ColorModeProviderProps) {
  const [colorMode, setColorModeState] = React.useState<ColorMode>(defaultTheme);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(colorMode);
  }, [colorMode]);

  const value = React.useMemo<UseColorModeReturn>(
    () => ({
      colorMode,
      setColorMode: (next) => setColorModeState(next),
      toggleColorMode: () => setColorModeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [colorMode],
  );

  return <ColorModeContext.Provider value={value}>{children}</ColorModeContext.Provider>;
}

export function useColorMode(): UseColorModeReturn {
  return React.useContext(ColorModeContext);
}

export function useColorModeValue<T>(light: T, dark: T): T {
  const { colorMode } = useColorMode();
  return colorMode === 'dark' ? dark : light;
}

export function ColorModeIcon() {
  const { colorMode } = useColorMode();
  return colorMode === 'dark' ? <LuMoon size={18} /> : <LuSun size={18} />;
}

export type ColorModeButtonProps = Omit<IconButtonProps, 'aria-label'>;

export const ColorModeButton = React.forwardRef<HTMLButtonElement, ColorModeButtonProps>(
  function ColorModeButton(props, ref) {
    const { toggleColorMode } = useColorMode();
    return (
      <IconButton
        onClick={toggleColorMode}
        variant="ghost"
        aria-label="Toggle color mode"
        size="sm"
        ref={ref}
        {...props}
      >
        <ColorModeIcon />
      </IconButton>
    );
  },
);

export type LightModeProps = SpanProps;

export const LightMode = React.forwardRef<HTMLSpanElement, LightModeProps>(
  function LightMode(props, ref) {
    return (
      <Span
        color="fg"
        display="contents"
        className="chakra-theme light"
        colorPalette="gray"
        colorScheme="light"
        ref={ref}
        {...props}
      />
    );
  },
);

export type DarkModeProps = SpanProps;

export const DarkMode = React.forwardRef<HTMLSpanElement, DarkModeProps>(
  function DarkMode(props, ref) {
    return (
      <Span
        color="fg"
        display="contents"
        className="chakra-theme dark"
        colorPalette="gray"
        colorScheme="dark"
        ref={ref}
        {...props}
      />
    );
  },
);
