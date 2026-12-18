import React from 'react';
import { motion } from 'framer-motion';
import Pubmats from '../Pubmats/Pubmats.jsx';
import Sublimation from '../Sublimation/Sublimation.jsx';

function Designs({ loading = false }) {
    return (
        <div id='designs' className='w-full min-h-screen pt-28 pb-20'>
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className='flex flex-col items-center text-center px-4 mb-8'
            >
                <p className='text-xs font-semibold uppercase tracking-[0.2em] text-theme-muted mb-2'>
                    Visual Showcase
                </p>
                <h1 className='text-4xl md:text-6xl font-bold text-theme-primary tracking-tight'>
                    Designs
                </h1>
            </motion.div>

            <section id='pubmats'>
                <Pubmats loading={loading} />
            </section>

            <section id='sublimation'>
                <Sublimation loading={loading} />
            </section>
        </div>
    );
}

export default Designs;
