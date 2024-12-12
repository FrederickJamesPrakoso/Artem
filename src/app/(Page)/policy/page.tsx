import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
    return (
        <div className="bg-[#0B3B49] text-[#FFECD1] min-h-screen">
            <title>Privacy Policy - ARTEM</title>
            <header className="py-8">
                <div className="container mx-auto text-center">
                    <h1 className="text-4xl font-bold">Privacy Policy</h1>
                    <p className="text-lg mt-2">
                        <Link href="/home">
                            <span className="hover:text-blue-500 cursor-pointer">Home</span>
                        </Link>
                        <span className="mx-5">&gt;</span>
                        <span className="cursor-pointer text-blue-500">Privacy Policy</span>
                    </p>
                </div>
            </header>
            <section className="py-16">
                <div className="container mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-4">Our Commitment to Privacy</h2>
                    <p className="text-lg">
                        Your privacy is important to us. This page explains how ARTEM collects, uses, and protects your information.
                    </p>
                </div>
            </section>
            <section className="bg-[#0B3B49] py-16">
                <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="p-8 rounded-lg">
                        <h3 className="text-2xl font-bold mb-4">Information We Collect</h3>
                        <p>
                            We collect personal information you provide, such as your name, email address, and any data submitted
                            through our platform. Additionally, we collect usage data, including browser type and IP address.
                        </p>
                    </div>
                    <div className="p-8 rounded-lg">
                        <h3 className="text-2xl font-bold mb-4">How We Use Your Information</h3>
                        <p>
                            The information collected is used to improve our services, communicate updates, and analyze platform
                            performance. We do not sell your data to third parties.
                        </p>
                    </div>
                    <div className="p-8 rounded-lg">
                        <h3 className="text-2xl font-bold mb-4">Sharing Your Information</h3>
                        <p>
                            Your data may be shared with trusted partners solely for operational purposes. We implement strict
                            confidentiality agreements to protect your information.
                        </p>
                    </div>
                    <div className="p-8 rounded-lg">
                        <h3 className="text-2xl font-bold mb-4">Your Rights</h3>
                        <p>
                            You have the right to access, modify, or delete your personal data. Please contact us at{' '}
                            <span className="font-bold">privacy@artem.com</span> for any inquiries or requests.
                        </p>
                    </div>
                </div>
            </section>
            <footer className="py-8 text-center">
                <p className="text-sm">&copy; {new Date().getFullYear()} ARTEM. All rights reserved.</p>
            </footer>
        </div>
    );
}
