import axios from "axios";
import { parseJobicyXML, generateJobHash, ParsedJob } from "../utils/xmlToJson";

const JOBICY_APIS = [
  "https://jobicy.com/?feed=job_feed",
  "https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time",
  "https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france",
  "https://jobicy.com/?feed=job_feed&job_categories=design-multimedia",
  "https://jobicy.com/?feed=job_feed&job_categories=data-science",
  "https://jobicy.com/?feed=job_feed&job_categories=copywriting",
  "https://jobicy.com/?feed=job_feed&job_categories=business",
  "https://jobicy.com/?feed=job_feed&job_categories=management",
];

const HIGHER_ED_JOBS_API = "https://www.higheredjobs.com/rss/articleFeed.cfm";

interface FetchResult {
  source: string;
  jobs: (ParsedJob & { externalHash: string })[];
  url: string;
}

export class JobFetcherService {
  static async fetchJobicyJobs(): Promise<FetchResult[]> {
    const results: FetchResult[] = [];

    for (const url of JOBICY_APIS) {
      try {
        console.log(`Fetching from Jobicy: ${url}`);
        const response = await axios.get(url, {
          timeout: 10000,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        });

        const jobs = await parseJobicyXML(response.data);
        const enrichedJobs = jobs.map((job) => ({
          ...job,
          source: "jobicy",
          externalHash: generateJobHash(job),
        }));

        results.push({
          source: "jobicy",
          jobs: enrichedJobs,
          url,
        });

        console.log(`Fetched ${enrichedJobs.length} jobs from ${url}`);
      } catch (error) {
        console.error(`Error fetching from ${url}:`, error);
      }
    }

    return results;
  }

  static async fetchHigherEdJobs(): Promise<FetchResult> {
    try {
      console.log(`Fetching from HigherEdJobs: ${HIGHER_ED_JOBS_API}`);
      const response = await axios.get(HIGHER_ED_JOBS_API, {
        timeout: 10000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });

      const jobs = await parseJobicyXML(response.data);
      const enrichedJobs = jobs.map((job) => ({
        ...job,
        source: "higheredjobs",
        externalHash: generateJobHash(job),
      }));

      console.log(`Fetched ${enrichedJobs.length} jobs from HigherEdJobs`);

      return {
        source: "higheredjobs",
        jobs: enrichedJobs,
        url: HIGHER_ED_JOBS_API,
      };
    } catch (error) {
      console.error(`Error fetching from HigherEdJobs:`, error);
      return {
        source: "higheredjobs",
        jobs: [],
        url: HIGHER_ED_JOBS_API,
      };
    }
  }

  static async fetchAllJobs(): Promise<FetchResult[]> {
    const jobicyResults = await this.fetchJobicyJobs();
    const higheredJobsResult = await this.fetchHigherEdJobs();

    return [...jobicyResults, higheredJobsResult];
  }
}
