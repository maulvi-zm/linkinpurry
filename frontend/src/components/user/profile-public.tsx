import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Mail, MapPin, Phone, UserPlus } from "lucide-react"
import { Badge } from "../ui/badge"
const skills = [
    "Node.js",
    "Express",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "AWS",
]
export function ProfilePublic({ profileData }: { profileData: any }) {
    return (
        <div className="gap-8 flex flex-col w-full lg:flex-row">
            <Card className="w-full lg:basis-1/2 mx-auto">
                <CardContent className="flex flex-col items-center gap-4 p-4">
                    <Avatar className="w-20 h-20">
                        <AvatarImage src={profileData.avatarUrl} alt={profileData.name} />
                        <AvatarFallback>{profileData.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1 text-center">
                        <h2 className="text-2xl font-bold">Anshan Haso</h2>
                        <p className="text-muted-foreground">Project Manager</p>
                    </div>
                    <div className="flex items-center justify-center gap-12 text-center">
                        <div>
                            <div className="text-2xl font-bold">184</div>
                            <div className="text-xs text-muted-foreground">Posts</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold">4.5K</div>
                            <div className="text-xs text-muted-foreground">Connections</div>
                        </div>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <UserPlus className="h-full cursor-pointer" />
                                </TooltipTrigger>
                                <TooltipContent>
                                    Connect
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                    <div className="space-y-2 text-sm flex flex-col w-full justify-start">
                        <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            anshan@gmail.com
                        </div>
                        <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            (+1-878) 8654 239 581
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            New York
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className='h-full w-full flex flex-col gap-4'>
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle className="font-bold text-xl">Work History </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Hi I'm Anna Adame, It will be as simple as Occidental; in fact, it will be Occidental. To an English person, it will seem like simplified English, as a skeptical Cambridge friend of mine told me what Occidental is European languages are members of the same family.

                            You always want to make sure that your fonts work well together and try to limit the number of fonts you use to three or less. Experiment and play around with the fonts that you already have in the software you’re working with reputable font websites. This may be the most commonly encountered tip I received from the designers I spoke with. They highly encourage that you use different fonts in one design, but do not over-exaggerate and go overboard.
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Skils</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {skills.map((skill) => (
                                <Badge key={skill} variant="secondary" className="text-sm font-medium">
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div >
    )
}

