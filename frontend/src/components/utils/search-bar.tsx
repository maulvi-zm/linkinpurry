import { useState } from 'react'
import { Input } from '@/components/ui/input'

export function SearchBar() {
    const [search, setSearch] = useState('')

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
        // Implement search logic here, e.g., call an API or filter local data
    }

    return (
        <div className="mb-6">
            <Input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={handleSearch}
                className="w-full max-w-md"
            />
        </div>
    )
}

