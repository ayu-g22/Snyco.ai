import { ArrowRight, Mail, Users, Clock, Shield, Zap } from 'lucide-react';
import { useState } from 'react';
import ScrollSection from './ScrollSection';
import SplitText from './SplitText';
import SplitTextScroll from './SplitTextScroll';
import Aurora from './Aurora';



const Hero = () => {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email) {
            setIsSubmitted(true);
            // Handle email submission here
            console.log('Email submitted:', email);
        }
    };

    return (
        <>
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 overflow-hidden" style={{ backgroundColor: '#000000' }}>
                <div className="absolute inset-0">
                    <Aurora
                        colorStops={["#7CFF67", "#B19EEF", "#5227FF"]}
                        blend={0.5}
                        amplitude={1.0}
                        speed={0.5}
                    />
                </div>

                <div className="container mx-auto px-4 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-900/20 border border-blue-700 text-blue-300 text-sm font-medium mb-8">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                            Coming Soon - Early Access Available
                        </div>

                        <div className="flex justify-center mb-8">
                            <a
                                href="http://localhost:3000"
                                className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-all active:scale-95"
                            >
                                <Zap className="w-4 h-4 text-yellow-400" />
                                Try demo
                                <ArrowRight className="w-4 h-4" />
                            </a>
                        </div>

                        <div className="mb-8">
                            <SplitText
                                text="Your personal AI assistant"
                                className="text-5xl md:text-7xl font-bold tracking-tight leading-tight text-white"
                                style={{ fontFamily: 'Söhne, -apple-system, BlinkMacSystemFont, sans-serif' }}
                                tag="h1"
                                delay={50}
                                duration={0.8}
                                ease="power3.out"
                                splitType="chars"
                                from={{ opacity: 0, y: 60 }}
                                to={{ opacity: 1, y: 0 }}
                                threshold={1}
                                rootMargin="100vh"
                                textAlign="center"
                            />
                            <br />
                            <SplitText
                                text="at your fingertips"
                                className="text-5xl md:text-7xl font-bold tracking-tight leading-tight text-gray-300"
                                style={{ fontFamily: 'Söhne, -apple-system, BlinkMacSystemFont, sans-serif' }}
                                tag="span"
                                delay={30}
                                duration={0.8}
                                ease="power3.out"
                                splitType="chars"
                                from={{ opacity: 0, y: 60 }}
                                to={{ opacity: 1, y: 0 }}
                                threshold={1}
                                rootMargin="100vh"
                                textAlign="center"
                            />
                        </div>

                        <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
                            Stop wasting time switching apps. Your AI understands context, completes tasks, replies, plans, and organizes — all with a single click.
                        </p>

                        {/* Early Access Form */}
                        <div className="max-w-md mx-auto mb-16">
                            {!isSubmitted ? (
                                <form onSubmit={handleSubmit} className="flex items-center bg-white/5 rounded-full border border-white/10 p-1">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        className="flex-1 px-5 py-3 bg-transparent text-white placeholder-gray-400 focus:outline-none"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        className="px-6 py-3 bg-white text-black rounded-full font-medium hover:bg-gray-100 transition-colors"
                                    >
                                        Join Waitlist
                                    </button>
                                </form>
                            ) : (
                                <div className="p-4 bg-green-500/10 border border-green-400/20 rounded-xl text-green-300 text-center">
                                    ✓ You're on the list! We'll notify you when Stealth launches.
                                </div>
                            )}
                        </div>


                    </div>
                </div>
            </section>

            {/* Content Sections */}
            <section className="py-24" style={{ backgroundColor: '#000000' }}>
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-semibold text-white mb-4">Why Email Automation Matters</h2>
                            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
                                The average professional spends 28% of their workweek managing email.
                                Stealth gives you back your time.
                            </p>
                        </div>

                        <div className="space-y-12">
                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                    <Zap className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-medium text-white mb-2">AI-Powered Responses</h3>
                                    <p className="text-gray-300">
                                        Advanced AI analyzes email context and tone to generate replies that match your communication style.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                    <Clock className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-medium text-white mb-2">Save Hours Daily</h3>
                                    <p className="text-gray-300">
                                        Reduce email response time from minutes to seconds. Focus on what matters most.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                    <Mail className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-medium text-white mb-2">One-Click Approval</h3>
                                    <p className="text-gray-300">
                                        Review AI-generated replies and send them with a single click while maintaining full control.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20" style={{ backgroundColor: '#000000' }}>
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-white mb-4">How Stealth Works</h2>
                        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                            Three simple steps to transform your email workflow and reclaim your time.
                        </p>
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="space-y-12">
                            <ScrollSection>
                                <div className="flex flex-col md:flex-row items-center gap-8">
                                    <div className="flex-1">

                                        <SplitTextScroll
                                            text="Connect Your Email"
                                            className="text-2xl font-semibold text-white mb-4"
                                            tag="h3"
                                            delay={30}
                                            duration={0.6}
                                            ease="power3.out"
                                            splitType="chars"
                                            from={{ opacity: 0, y: 30 }}
                                            to={{ opacity: 1, y: 0 }}
                                            threshold={0.3}
                                            rootMargin="-50px"
                                            textAlign="left"
                                        />
                                        <p className="text-gray-300 leading-relaxed">
                                            Seamlessly integrate with Gmail, Outlook, or any email provider.
                                            Stealth works in the background without changing your existing workflow.
                                        </p>
                                    </div>
                                    <div className="flex-1 rounded-xl p-8 h-64 flex items-center justify-center" style={{ backgroundColor: '#000000' }}>
                                        <div className="text-gray-300 text-center">
                                            <Mail className="w-16 h-16 mx-auto mb-4" />
                                            <div>Email Integration</div>
                                        </div>
                                    </div>
                                </div>
                            </ScrollSection>

                            <ScrollSection>
                                <div className="flex flex-col md:flex-row-reverse items-center gap-8">
                                    <div className="flex-1">

                                        <SplitTextScroll
                                            text="AI Analyzes & Drafts"
                                            className="text-2xl font-semibold text-white mb-4"
                                            tag="h3"
                                            delay={30}
                                            duration={0.6}
                                            ease="power3.out"
                                            splitType="chars"
                                            from={{ opacity: 0, y: 30 }}
                                            to={{ opacity: 1, y: 0 }}
                                            threshold={0.3}
                                            rootMargin="-50px"
                                            textAlign="left"
                                        />
                                        <p className="text-gray-300 leading-relaxed">
                                            Our AI reads incoming emails, understands context and tone, then generates
                                            appropriate responses that match your communication style.
                                        </p>
                                    </div>
                                    <div className="flex-1 rounded-xl p-8 h-64 flex items-center justify-center" style={{ backgroundColor: '#000000' }}>
                                        <div className="text-gray-300 text-center">
                                            <Zap className="w-16 h-16 mx-auto mb-4" />
                                            <div>AI Processing</div>
                                        </div>
                                    </div>
                                </div>
                            </ScrollSection>

                            <ScrollSection>
                                <div className="flex flex-col md:flex-row items-center gap-8">
                                    <div className="flex-1">

                                        <SplitTextScroll
                                            text="Review & Send"
                                            className="text-2xl font-semibold text-white mb-4"
                                            tag="h3"
                                            delay={30}
                                            duration={0.6}
                                            ease="power3.out"
                                            splitType="chars"
                                            from={{ opacity: 0, y: 30 }}
                                            to={{ opacity: 1, y: 0 }}
                                            threshold={0.3}
                                            rootMargin="-50px"
                                            textAlign="left"
                                        />
                                        <p className="text-gray-300 leading-relaxed">
                                            Review the AI-generated response, make any edits if needed,
                                            and send with one click. Your inbox stays organized automatically.
                                        </p>
                                    </div>
                                    <div className="flex-1 rounded-xl p-8 h-64 flex items-center justify-center" style={{ backgroundColor: '#000000' }}>
                                        <div className="text-gray-300 text-center">
                                            <ArrowRight className="w-16 h-16 mx-auto mb-4" />
                                            <div>One-Click Send</div>
                                        </div>
                                    </div>
                                </div>
                            </ScrollSection>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Hero;