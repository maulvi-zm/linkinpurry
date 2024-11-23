import React from 'react';
import JobEntry from './job-entry';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

interface Job {
    title: string;
    company: string;
    date: string;
    description: string;
}

const jobs: Job[] = [
    {
        title: "Senior Software Engineer",
        company: "Tech Innovators Inc.",
        date: "Jan 2020 - Present",
        description: "Leading development of cutting-edge web applications using React and Node.js."
    },
    {
        title: "Software Engineer",
        company: "Digital Solutions Ltd.",
        date: "Mar 2017 - Dec 2019",
        description: "Developed and maintained multiple client-facing applications."
    },
    {
        title: "Junior Developer",
        company: "StartUp Ventures",
        date: "Jun 2015 - Feb 2017",
        description: "Assisted in the development of mobile apps and gained experience in Agile methodologies."
    }
];

const JobHistory: React.FC = () => {
    return (
        <Card className=" mx-auto">
            <CardHeader>
                <CardTitle className="text-xl font-bold">Job History</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {jobs.map((job, index) => (
                        <JobEntry
                            key={index}
                            title={job.title}
                            company={job.company}
                            date={job.date}
                            description={job.description}
                            isLast={index === jobs.length - 1}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

export default JobHistory;

