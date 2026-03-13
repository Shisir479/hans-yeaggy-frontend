import React from 'react';
import { Shield, Lock, Eye, FileText, Database, Share2 } from 'lucide-react';

export default function PrivacyPolicyPage() {
    const lastUpdated = 'February 18, 2026';

    return (
        <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white pt-24 pb-20 transition-colors duration-300">
            {/* Header Section */}
            <section className="relative container mx-auto px-4 mb-20">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-block p-3 bg-zinc-100 dark:bg-zinc-900 mb-6">
                        <Shield className="w-8 h-8 text-zinc-800 dark:text-zinc-200" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-light tracking-tighter mb-8">
                        Privacy Policy
                    </h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400 font-light max-w-2xl mx-auto leading-relaxed">
                        Your privacy is critically important to us. We are committed to protecting your personal information and your right to privacy.
                    </p>
                    <div className="mt-8 inline-block px-4 py-1.5 border border-zinc-200 dark:border-zinc-800">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">Last Updated: {lastUpdated}</span>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-0 left-10 w-px h-full bg-gradient-to-b from-transparent via-zinc-200 dark:via-zinc-800 to-transparent opacity-50 hidden md:block"></div>
                <div className="absolute top-0 right-10 w-px h-full bg-gradient-to-b from-transparent via-zinc-200 dark:via-zinc-800 to-transparent opacity-50 hidden md:block"></div>
            </section>

            {/* Content Section */}
            <section className="container mx-auto px-4">
                <div className="max-w-3xl mx-auto space-y-16">

                    {/* Introduction */}
                    <div className="prose dark:prose-invert max-w-none">
                        <p className="text-xl text-zinc-800 dark:text-zinc-200 font-light leading-relaxed">
                            At Hans Yaeggy Fine Arts (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), we respect your privacy and are committed to protecting it through our compliance with this policy. This policy describes the types of information we may collect from you or that you may provide when you visit the website hansyaeggy.com (our &quot;Website&quot;) and our practices for collecting, using, maintaining, protecting, and disclosing that information.
                        </p>
                    </div>

                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-8 md:p-12 border border-zinc-100 dark:border-zinc-800/50">
                        <h2 className="text-2xl md:text-3xl font-light mb-8 flex items-center gap-4">
                            <Database className="w-6 h-6 text-zinc-500" strokeWidth={1.5} />
                            Information We Collect
                        </h2>
                        <div className="space-y-6 text-zinc-700 dark:text-zinc-300 font-light leading-relaxed">
                            <p>
                                We collect several types of information from and about users of our Website, including information:
                            </p>
                            <ul className="list-disc pl-5 space-y-2 marker:text-zinc-400">
                                <li>By which you may be personally identified, such as name, postal address, e-mail address, telephone number (&quot;personal information&quot;);</li>
                                <li>That is about you but individually does not identify you, such as traffic data, location data, logs, and other communication data and the resources that you access and use on the Website.</li>
                            </ul>
                            <p>
                                We collect this information directly from you when you provide it to us and automatically as you navigate through the site.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-8 border-t border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors duration-500">
                            <FileText className="w-8 h-8 text-zinc-800 dark:text-zinc-200 mb-6" strokeWidth={1.5} />
                            <h3 className="text-xl font-medium mb-4">How We Use Your Information</h3>
                            <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed text-sm">
                                We use information that we collect about you or that you provide to us, including any personal information to present our Website and its contents to you; to provide you with information, products, or services that you request from us; and to fulfill any other purpose for which you provide it.
                            </p>
                        </div>

                        <div className="p-8 border-t border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors duration-500">
                            <Share2 className="w-8 h-8 text-zinc-800 dark:text-zinc-200 mb-6" strokeWidth={1.5} />
                            <h3 className="text-xl font-medium mb-4">Disclosure of Information</h3>
                            <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed text-sm">
                                We do not sell, trade, or otherwise transfer to outside parties your Personally Identifiable Information unless we provide users with advance notice. This does not include website hosting partners and other parties who assist us in operating our website.
                            </p>
                        </div>
                    </div>

                    <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black p-8 md:p-12">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <Lock className="w-10 h-10 flex-shrink-0" strokeWidth={1.5} />
                            <div>
                                <h2 className="text-2xl font-light mb-4">Data Security</h2>
                                <p className="font-light leading-relaxed opacity-90">
                                    We have implemented measures designed to secure your personal information from accidental loss and from unauthorized access, use, alteration, and disclosure. All information you provide to us is stored on our secure servers behind firewalls. Any payment transactions will be encrypted using SSL technology.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8 py-10 border-t border-zinc-200 dark:border-zinc-800">
                        <h2 className="text-2xl md:text-3xl font-light flex items-center gap-4">
                            <Eye className="w-6 h-6 text-zinc-500" strokeWidth={1.5} />
                            Your Rights
                        </h2>
                        <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
                            You may send us an email to request access to, correct or delete any personal information that you have provided to us. We may not accommodate a request to change information if we believe the change would violate any law or legal requirement or cause the information to be incorrect.
                        </p>
                    </div>

                    <div className="text-center pt-20 border-t border-zinc-200 dark:border-zinc-800">
                        <p className="text-zinc-500 text-sm font-light mb-4">Have questions about our privacy practices?</p>
                        <a href="mailto:contact@hansyaeggy.com" className="inline-block text-lg font-medium border-b border-black dark:border-white pb-0.5 hover:opacity-70 transition-opacity">
                            Contact Support
                        </a>
                    </div>

                </div>
            </section>
        </div>
    );
}
