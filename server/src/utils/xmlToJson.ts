import { parseStringPromise } from "xml2js";

export interface ParsedJob {
  externalId: string;
  title: string;
  description: string;
  category?: string;
  jobType?: string;
  location?: string;
  company: string;
  salary?: string;
  postedDate?: Date;
  url?: string;
}

export const parseJobicyXML = async (xml: string): Promise<ParsedJob[]> => {
  try {
    const parsed = await parseStringPromise(xml);
    const jobs: ParsedJob[] = [];

    if (parsed.rss?.channel?.[0]?.item) {
      const items = parsed.rss.channel[0].item;

      for (const item of items) {
        try {
          const job: ParsedJob = {
            externalId: item.guid?.[0] || item.link?.[0] || Math.random().toString(),
            title: item.title?.[0] || "Untitled",
            description: item.description?.[0] || "",
            category: item.category?.[0] || "",
            jobType: "",
            location: item.location?.[0] || "",
            company: item.company?.[0] || "",
            salary: item.salary?.[0] || "",
            postedDate: item.pubDate?.[0]
              ? new Date(item.pubDate[0])
              : new Date(),
            url: item.link?.[0] || "",
          };

          jobs.push(job);
        } catch (error) {
          console.error("Error parsing individual job:", error);
          continue;
        }
      }
    }

    return jobs;
  } catch (error) {
    console.error("Error parsing XML:", error);
    throw new Error("Failed to parse XML");
  }
};

export const generateJobHash = (job: ParsedJob): string => {
  const str = `${job.title}|${job.company}|${job.location}|${job.description}`;
  return require("crypto").createHash("md5").update(str).digest("hex");
};
