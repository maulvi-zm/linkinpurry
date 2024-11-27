import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import useDebounce from '@/hooks/use-debounce';

export function SearchBar({ callback }: { callback: (searchTerm: string) => void }) {
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    // Simulated search effect that only runs on debounced value
    useEffect(() => {
        if (debouncedSearchTerm) {
            callback(debouncedSearchTerm)
        }
    }, [debouncedSearchTerm]);

    return (
        <div className="mb-6">
            <Input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full max-w-md"
            />
        </div>
    )
}

