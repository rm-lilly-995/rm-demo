"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface BreadcrumbStep {
  label: string;
  href?: string; // If no href, it's the current page
}

interface CommonBreadcrumbsProps {
  steps: BreadcrumbStep[];
}

export function CommonBreadcrumbs({ steps }: CommonBreadcrumbsProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-12 pt-6">
      <Breadcrumb>
        <BreadcrumbList className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-(--gv-muted)">
          {/* Always start with Home */}
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/" className="flex items-center gap-1 hover:text-(--gv-lacquer) transition-colors">
                <Home className="h-3 w-3" />
                HOME
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>

          {steps.map((step, index) => (
            <span key={index} className="flex items-center gap-2">
              <BreadcrumbSeparator>
                <ChevronRight className="h-3 w-3" />
              </BreadcrumbSeparator>
              
              <BreadcrumbItem>
                {step.href ? (
                  <BreadcrumbLink asChild>
                    <Link 
                      href={step.href} 
                      className="hover:text-(--gv-lacquer) transition-colors truncate max-w-37.5 sm:max-w-none"
                    >
                      {step.label}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="text-zinc-400 truncate max-w-37.5 sm:max-w-none">
                    {step.label}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </span>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}