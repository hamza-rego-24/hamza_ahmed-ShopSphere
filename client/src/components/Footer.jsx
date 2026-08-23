export default function Footer() {
    let links = ['company', 'customer service', 'legal'];
    let subLinks = ['about us', 'contact support', 'shipping policy', 'returns', 'privacy policy'];
    
    return (
        <footer className="w-full mt-auto bg-surface-container-highest py-12 px-margin-mobile md:px-margin-desktop">
            <div className="max-w-container-max mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">

                <div className="space-y-4 col-span-1 sm:col-span-2 md:col-span-1">
                    <div className="font-headline-md text-headline-md font-bold text-primary">Luggie</div>
                    <p className="font-body-md text-body-md text-on-surface-variant">Elevating the everyday with premium essentials.</p>
                </div>
                {links.map((value, index) => {
                    return (
                        <div className="space-y-4" key={index}>
                            <h4 className="font-label-sm text-label-sm font-semibold text-on-surface capitalize">{value}</h4>
                            <ul className="space-y-2">
                                <li><a className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus-within:ring-2 focus-within:ring-primary rounded capitalize" href="#">{subLinks[index * 2]}</a></li>
                                <li><a className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus-within:ring-2 focus-within:ring-primary rounded capitalize" href="#">{index * 2 + 1 < 5 ? subLinks[index * 2 + 1] : ''}</a></li>
                            </ul>
                        </div>
                    )
                })}
            </div>
            <div className="max-w-container-max mx-auto mt-12 pt-8 border-t border-outline-variant/30 text-center md:text-left">
                <p className="font-body-md text-body-md text-on-surface-variant">© 2026 Luggie Retail. All rights reserved.</p>
            </div>
        </footer>
    )
}