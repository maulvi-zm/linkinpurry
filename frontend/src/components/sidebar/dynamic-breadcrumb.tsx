import React from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbSeparator,
    BreadcrumbPage
} from '@/components/ui/breadcrumb';

const DynamicBreadcrumb = () => {
    const router = useRouterState({
        select: (state) => state.location,
    })

    // Get the current route segments
    const getRouteSegments = () => {
        const pathname = router.pathname;
        const segments = pathname.split('/').filter(Boolean);

        return segments.map((segment, index) => {
            const path = '/' + segments.slice(0, index + 1).join('/');
            return {
                name: segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' '),
                path
            };
        });
    };

    const segments = getRouteSegments();

    return (
        <Breadcrumb>
            <BreadcrumbList>
                {/* Home link is always visible on desktop */}
                <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink asChild>
                        <Link to="/">Home</Link>
                    </BreadcrumbLink>
                </BreadcrumbItem>

                {segments.map((segment, index) => (
                    <React.Fragment key={segment.path}>
                        <BreadcrumbSeparator className="hidden md:block" />
                        <BreadcrumbItem>
                            {index === segments.length - 1 ? (
                                <BreadcrumbPage>{segment.name}</BreadcrumbPage>
                            ) : (
                                <BreadcrumbLink asChild>
                                    <Link to={segment.path}>{segment.name}</Link>
                                </BreadcrumbLink>
                            )}
                        </BreadcrumbItem>
                    </React.Fragment>
                ))}
            </BreadcrumbList>
        </Breadcrumb>
    );
};

export default DynamicBreadcrumb;
