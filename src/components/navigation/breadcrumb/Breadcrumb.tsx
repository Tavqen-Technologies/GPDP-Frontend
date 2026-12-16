'use client';

import { Breadcrumb as ChakraBreadcrumb } from '@chakra-ui/react';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: readonly BreadcrumbItem[];
  ariaLabel?: string;
}

export function Breadcrumb({ items, ariaLabel = 'Breadcrumb' }: BreadcrumbProps) {
  return (
    <ChakraBreadcrumb.Root aria-label={ariaLabel} size="sm">
      <ChakraBreadcrumb.List flexWrap="wrap" gap={1.5}>
        {items.map((item, idx) => {
          const isCurrent = idx === items.length - 1;
          return (
            <Fragment key={`${idx}-${item.label}`}>
              <ChakraBreadcrumb.Item>
                {isCurrent || !item.href ? (
                  <ChakraBreadcrumb.CurrentLink aria-current={isCurrent ? 'page' : undefined}>
                    {item.label}
                  </ChakraBreadcrumb.CurrentLink>
                ) : (
                  <ChakraBreadcrumb.Link asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </ChakraBreadcrumb.Link>
                )}
              </ChakraBreadcrumb.Item>
              {!isCurrent ? (
                <ChakraBreadcrumb.Separator>
                  <ChevronRight
                    size={ICON_SIZES.sm}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </ChakraBreadcrumb.Separator>
              ) : null}
            </Fragment>
          );
        })}
      </ChakraBreadcrumb.List>
    </ChakraBreadcrumb.Root>
  );
}
