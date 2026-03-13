import React from 'react';
import { Scale, FileCheck, AlertCircle, HelpCircle, ShieldCheck } from 'lucide-react';

export default function TermsOfServicePage() {
    const lastUpdated = 'February 18, 2026';

    return (
        <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white pt-24 pb-20 transition-colors duration-300">
            {/* Header Section */}
            <section className="relative container mx-auto px-4 mb-20">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-block p-3 bg-zinc-100 dark:bg-zinc-900 mb-6">
                        <Scale className="w-8 h-8 text-zinc-800 dark:text-zinc-200" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-light tracking-tighter mb-8">
                        Terms of Service
                    </h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400 font-light max-w-2xl mx-auto leading-relaxed">
                        Please read these terms and conditions carefully before using Our Service. These terms outline the rules and regulations for the use of Hans Yaeggy Fine Arts&apos; Website.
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
                    <div className="prose dark:prose-invert max-w-none border-b border-zinc-200 dark:border-zinc-800 pb-10">
                        <p className="text-xl text-zinc-800 dark:text-zinc-200 font-light leading-relaxed">
                            By accessing this website we assume you accept these terms and conditions. Do not continue to use Hans Yaeggy Fine Arts if you do not agree to take all of the terms and conditions stated on this page.
                        </p>
                    </div>

                    <div className="grid gap-12">

                        <div className="flex gap-6 items-start group">
                            <div className="flex-shrink-0 mt-1">
                                <FileCheck className="w-6 h-6 text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h3 className="text-xl font-medium mb-3">1. License</h3>
                                <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed text-sm lg:text-base">
                                    Unless otherwise stated, Hans Yaeggy Fine Arts and/or its licensors own the intellectual property rights for all material on Hans Yaeggy Fine Arts. All intellectual property rights are reserved. You may access this from Hans Yaeggy Fine Arts for your own personal use subjected to restrictions set in these terms and conditions.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-6 items-start group">
                            <div className="flex-shrink-0 mt-1">
                                <AlertCircle className="w-6 h-6 text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h3 className="text-xl font-medium mb-3">2. Restrictions</h3>
                                <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed text-sm lg:text-base mb-4">
                                    You are specifically restricted from all of the following:
                                </p>
                                <ul className="list-disc pl-5 space-y-1 text-zinc-600 dark:text-zinc-400 font-light text-sm lg:text-base">
                                    <li>Publishing any Website material in any other media;</li>
                                    <li>Selling, sublicensing and/or otherwise commercializing any Website material;</li>
                                    <li>Publicly performing and/or showing any Website material;</li>
                                    <li>Using this Website in any way that is or may be damaging to this Website;</li>
                                    <li>Using this Website in any way that impacts user access to this Website;</li>
                                </ul>
                            </div>
                        </div>

                        <div className="flex gap-6 items-start group">
                            <div className="flex-shrink-0 mt-1">
                                <ShieldCheck className="w-6 h-6 text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h3 className="text-xl font-medium mb-3">3. No Warranties</h3>
                                <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed text-sm lg:text-base">
                                    This Website is provided &quot;as is&quot; with all faults, and Hans Yaeggy Fine Arts express no representations or warranties, of any kind related to this Website or the materials contained on this Website. Also, nothing contained on this Website shall be interpreted as advising you.
                                </p>
                            </div>
                        </div>

                    </div>

                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-8 md:p-12 border border-zinc-100 dark:border-zinc-800/50 mt-16">
                        <h2 className="text-2xl font-light mb-6">Limitation of Liability</h2>
                        <p className="text-zinc-700 dark:text-zinc-300 font-light leading-relaxed">
                            In no event shall Hans Yaeggy Fine Arts, nor any of its officers, directors and employees, be held liable for anything arising out of or in any way connected with your use of this Website whether such liability is under contract. Hans Yaeggy Fine Arts, including its officers, directors and employees shall not be held liable for any indirect, consequential or special liability arising out of or in any way connected with your use of this Website.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
                        <div className="border border-zinc-200 dark:border-zinc-800 p-6">
                            <h3 className="text-lg font-medium mb-2">Severability</h3>
                            <p className="text-sm text-zinc-500 font-light">
                                If any provision of these Terms is found to be invalid under any applicable law, such provisions shall be deleted without affecting the remaining provisions herein.
                            </p>
                        </div>
                        <div className="border border-zinc-200 dark:border-zinc-800 p-6">
                            <h3 className="text-lg font-medium mb-2">Variation of Terms</h3>
                            <p className="text-sm text-zinc-500 font-light">
                                Hans Yaeggy Fine Arts is permitted to revise these Terms at any time as it sees fit, and by using this Website you are expected to review these Terms on a regular basis.
                            </p>
                        </div>
                    </div>

                    <div className="text-center pt-16 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="inline-flex items-center gap-2 text-zinc-400 mb-6">
                            <HelpCircle className="w-5 h-5" />
                            <span className="text-sm font-light">Need clarification on our terms?</span>
                        </div>
                        <br />
                        <a href="mailto:contact@hansyaeggy.com" className="inline-block px-8 py-3 bg-black dark:bg-white text-white dark:text-black font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors">
                            Contact Legal Team
                        </a>
                    </div>

                </div>
            </section>
        </div>
    );
}
