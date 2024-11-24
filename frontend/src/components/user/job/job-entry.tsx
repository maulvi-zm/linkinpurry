import React from 'react';
import { Card, CardContent } from "@/components/ui/card"

interface JobEntryProps {
    title: string;
    company: string;
    date: string;
    description: string;
    isLast: boolean;
}

const JobEntry: React.FC<JobEntryProps> = ({ title, company, date, description, isLast }) => {
    return (
        <div className="flex">
            <div className="flex flex-col items-center mr-4">
                <div className="w-4 h-4 mt-2 bg-primary rounded-full"></div>
                {!isLast && <div className="w-0.5 h-full bg-muted mt-2"></div>}
            </div>
            <div className="flex-1 mb-4">
                <h3 className="text-lg font-bold text-primary">{title}</h3>
                <p className="text-muted-foreground text-md font-semibold">{company}</p>
                <p className="text-sm text-muted-foreground mb-2">{date}</p>
                <p className="text-foreground">{description}</p>
            </div>
        </div>
    );
};

export default JobEntry;

