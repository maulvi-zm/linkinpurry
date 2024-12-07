import * as React from 'react'
import { createLink, LinkComponent } from '@tanstack/react-router'

interface BasicLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    icon?: React.ReactNode
}

const BasicLinkComponent = React.forwardRef<HTMLAnchorElement, BasicLinkProps>(
    (props, ref) => {
        const { className, icon, ...rest } = props;
        return (
            <a ref={ref} className={className} {...rest} >
                {icon}
            </a>
        )
    },
)

const CreatedLinkComponent = createLink(BasicLinkComponent)

export const IconLink: LinkComponent<typeof BasicLinkComponent> = (props) => {
    return <CreatedLinkComponent preload={'intent'} {...props} />
}
