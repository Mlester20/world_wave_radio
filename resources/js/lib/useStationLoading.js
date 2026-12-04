import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

/** Fast (cached) answers arrive before this, so nothing flickers. */
const DELAY_MS = 250;

/** True while a visit that will replace the station list is in flight. */
export function useStationLoading() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let timer;
        const stop = () => {
            clearTimeout(timer);
            setLoading(false);
        };
        const removeStart = router.on('start', ({ detail: { visit } }) => {
            if (visit.method !== 'get' || visit.prefetch || !['/', '/discover'].includes(visit.url.pathname)) return;
            clearTimeout(timer);
            timer = setTimeout(() => setLoading(true), DELAY_MS);
        });
        const removeFinish = router.on('finish', stop);

        return () => {
            clearTimeout(timer);
            removeStart();
            removeFinish();
        };
    }, []);

    return loading;
}
