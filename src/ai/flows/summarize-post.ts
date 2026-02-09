'use server';
/**
 * @fileOverview A mock AI flow for summarizing post content.
 */

type SummarizePostInput = {
    postContent: string;
};

type SummarizePostOutput = {
    summary: string;
};

export async function summarizePost(input: SummarizePostInput): Promise<SummarizePostOutput> {
    console.log("(Mock) Summarizing post content:", input.postContent);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return a generic, static summary for the prototype
    return {
        summary: "This is an AI-generated summary of the post. The author is sharing their thoughts and experiences on a particular topic, inviting engagement from the community."
    };
}
