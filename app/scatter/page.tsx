'use client';

import React from 'react';
import { works } from '@/lib/data';
import ScatterCanvas from '@/components/ScatterCanvas';

export default function ScatterPage() {
    return (
        <main>
            <ScatterCanvas works={works} />
        </main>
    );
}
