"""
generate_dataset.py - Generate a BBC News-style dataset for training
Creates a balanced dataset with 5 categories: business, entertainment, politics, sport, tech
"""

import csv
import os
import random

# Extended dataset with realistic BBC-style news articles
ARTICLES = {
    "business": [
        "The stock market experienced significant volatility today as investors reacted to new inflation data released by the government.",
        "Oil prices rose sharply after OPEC announced production cuts affecting global supply chains and energy markets.",
        "Major banks reported record profits this quarter driven by higher interest rates and strong consumer spending.",
        "Retail sales figures disappointed analysts as consumers cut back on spending amid rising living costs.",
        "The central bank raised interest rates by a quarter point to combat persistent inflation across the economy.",
        "Unemployment figures fell to a 50-year low as the job market continued its remarkable post-pandemic recovery.",
        "Corporate mergers and acquisitions reached record levels this year as companies seek growth through consolidation.",
        "Global supply chain disruptions continue to affect manufacturers causing delays and increased production costs.",
        "The housing market showed signs of cooling as mortgage rates climbed to their highest level in two decades.",
        "Commodity prices surged due to geopolitical tensions disrupting trade routes and international commerce.",
        "The European Central Bank signaled it would maintain accommodative monetary policy to support economic recovery.",
        "Investment in renewable energy sectors reached an all-time high as governments push green transition policies.",
        "Small businesses reported struggling with rising wages and material costs squeezing profit margins significantly.",
        "The trade deficit widened as imports surged while export growth remained sluggish in key manufacturing sectors.",
        "Startup funding dried up in the third quarter as venture capital firms grew cautious about overvalued tech companies.",
        "Factory output declined for the third consecutive month signaling a potential slowdown in industrial production.",
        "Consumer confidence improved slightly despite ongoing concerns about job security and household debt levels.",
        "The finance ministry unveiled a new budget plan aimed at reducing government debt while supporting infrastructure.",
        "Currency markets showed extreme volatility as traders reacted to unexpected central bank policy announcements.",
        "Pharmaceutical companies posted strong earnings as demand for new treatments and vaccines remained elevated.",
        "The automotive industry faces challenges from rising raw material costs and the transition to electric vehicles.",
        "Insurance premiums are expected to rise as climate-related claims increase across all major categories.",
        "Analysts predict economic contraction in the next quarter based on leading economic indicators declining.",
        "Foreign direct investment in emerging markets has slowed considerably due to global uncertainty.",
        "The banking sector faces new regulatory requirements aimed at improving financial stability and consumer protection.",
        "E-commerce sales continued to grow robustly as consumers increasingly prefer shopping online for convenience.",
        "Inflation in emerging markets outpaced developed economies creating challenges for central bank policymakers.",
        "The construction industry is booming as government stimulus funds flow into infrastructure development projects.",
        "Global shipping costs have normalized after years of pandemic-driven spikes disrupting international trade.",
        "Private equity firms are increasingly targeting healthcare companies as ageing populations drive healthcare demand.",
        "The labor market remains tight with employers struggling to fill vacancies despite offering higher salaries.",
        "Gold prices rose as investors sought safe haven assets amid economic uncertainty and geopolitical instability.",
        "Debt levels in developing nations reached concerning levels raising questions about long-term fiscal sustainability.",
        "New trade agreements between major economies promise to reduce tariffs and stimulate bilateral commerce growth.",
        "The gig economy continues expanding as platforms connect millions of freelance workers with employers globally.",
        "Energy companies are investing heavily in carbon capture technology to meet net-zero emission commitments.",
        "Retail banks are closing branches at an accelerating pace as customers migrate to digital banking services.",
        "Import tariffs on steel and aluminum are creating tension between major trading partners in international forums.",
        "The real estate investment trust sector saw inflows as investors sought inflation-protected income assets.",
        "Market analysts upgraded their economic growth forecasts following stronger than expected employment data.",
    ],

    "entertainment": [
        "The blockbuster film shattered box office records in its opening weekend attracting millions of viewers worldwide.",
        "A popular streaming service announced its biggest quarterly subscriber growth since launching its platform.",
        "The music awards ceremony drew controversy after several high-profile artists boycotted the event this year.",
        "A long-running television drama concluded its final season with a record-breaking audience tuning in for the finale.",
        "The celebrity couple announced their separation after years of marriage shocking fans around the world.",
        "A Grammy-winning singer announced a world tour with dates spanning multiple continents over eighteen months.",
        "The animated feature film won critical acclaim for its stunning visuals and heartfelt storytelling techniques.",
        "A major film studio cancelled several upcoming projects as it restructures its production slate going forward.",
        "The reality television competition returned with its highest ratings in years attracting a younger demographic.",
        "Hollywood actors and writers reached a historic agreement ending months of strikes that paralyzed productions.",
        "A debut novel became an instant bestseller after receiving glowing reviews from literary critics worldwide.",
        "The international film festival showcased independent cinema from over fifty countries sparking important conversations.",
        "Concert ticket prices reached unprecedented levels as fans scrambled to attend performances by top artists.",
        "A legendary rock band announced their farewell tour after decades of performing to sold-out crowds globally.",
        "The video game adaptation became the highest-rated show on the streaming platform breaking all previous records.",
        "An Oscar-winning director announced a return to filmmaking after a decade-long hiatus from the industry.",
        "The fashion week in Paris drew attention for its bold avant-garde designs pushing creative boundaries further.",
        "A popular podcast network was acquired by a media giant expanding its reach across multiple new markets.",
        "The comedy special sparked debate about the limits of humor and free speech in modern entertainment culture.",
        "A biographical film about a famous musician received rave reviews and is expected to perform well at awards.",
        "Digital streaming has fundamentally changed how audiences consume music television and film content today.",
        "The theatrical production transferred to Broadway after a successful run in London's West End theatre district.",
        "A social media influencer launched their own production company planning original content for streaming platforms.",
        "Celebrity culture faces scrutiny as discussions about parasocial relationships and mental health intensify.",
        "The animation studio unveiled its most ambitious project yet a decade-long cinematic universe expansion plan.",
        "Film critics argue that superhero fatigue is beginning to affect box office returns for major studio releases.",
        "The music industry celebrated a recovery in vinyl record sales as younger listeners embrace analogue formats.",
        "A documentary exposing industry practices sparked widespread discussion about accountability in entertainment.",
        "Rising production costs are forcing studios to reconsider the viability of expensive theatrical releases.",
        "The talent agency signed a record number of new clients reflecting optimism about the entertainment market.",
        "A well-known director's experimental new film divided critics and audiences at its premiere screening event.",
        "Award season kicked off with controversy as voters were accused of overlooking diverse performances and films.",
        "The music streaming platform announced exclusive deals with several major artists for original content creation.",
        "Television networks are adapting to viewer habits by releasing entire seasons at once rather than weekly episodes.",
        "A popular book series is being adapted into a prestige drama series with an internationally renowned cast.",
        "The entertainment industry is grappling with the implications of artificial intelligence on creative professions.",
        "Fan conventions drew record attendance this year as comic book and gaming culture entered the mainstream.",
        "A famous fashion designer announced retirement handing creative direction to a new generation of designers.",
        "The rivalry between streaming giants intensified as both platforms released major original programming simultaneously.",
        "Cultural critics praised the emergence of new voices in independent cinema challenging mainstream storytelling norms.",
    ],

    "politics": [
        "The prime minister announced sweeping reforms to the healthcare system following months of parliamentary debate.",
        "Election results showed a dramatic shift in voter sentiment as opposition parties made significant gains nationally.",
        "International leaders gathered at the summit to discuss climate change trade and geopolitical security challenges.",
        "The opposition party called for an emergency debate following revelations about government misconduct allegations.",
        "New immigration policies sparked protests across the country as advocacy groups challenged their legal validity.",
        "The president signed landmark legislation expanding healthcare coverage to millions of previously uninsured citizens.",
        "Diplomatic tensions rose between the two nations following disputed territorial claims in the border region.",
        "The parliament voted to approve the controversial budget after weeks of intense negotiations between coalition partners.",
        "A senior government minister resigned amid a scandal involving misuse of public funds and expense claims.",
        "International sanctions were imposed on the country following its continued violations of human rights agreements.",
        "The Supreme Court issued a landmark ruling with far-reaching implications for civil liberties and constitutional law.",
        "Political analysts predict the upcoming election will be decided by swing voters in key marginal constituencies.",
        "Foreign policy experts warned that current diplomatic strategies risk isolating the nation from key global partners.",
        "The government announced a new national security strategy in response to emerging cyber threats and terrorism.",
        "Coalition talks broke down after parties failed to agree on key policy priorities ahead of budget negotiations.",
        "The opposition leader called for a vote of no confidence in the government citing economic mismanagement issues.",
        "New environmental legislation passed by a narrow majority despite fierce lobbying from industrial interest groups.",
        "A corruption investigation led to the arrest of several senior officials from the ruling political party.",
        "The constitutional amendment sparked fierce debate with critics arguing it undermined democratic checks and balances.",
        "Regional autonomy demands intensified as local governments pushed for greater fiscal and legislative independence.",
        "The government unveiled its long-term infrastructure plan promising thousands of jobs and economic development.",
        "Trade negotiations resumed after a lengthy standoff with both sides expressing cautious optimism about progress.",
        "Voter turnout reached a record high as citizens expressed strong engagement with key national policy debates.",
        "The justice department launched an investigation into alleged foreign interference in the democratic election process.",
        "National security legislation expanded surveillance powers raising significant civil liberties concerns among lawmakers.",
        "The government faced criticism for its handling of the refugee crisis as numbers arriving at borders increased.",
        "A landmark peace agreement was signed between two historically hostile nations ending decades of armed conflict.",
        "Social welfare reform proposals faced fierce resistance from trade unions and civil society advocacy organizations.",
        "The committee published its findings on electoral funding irregularities recommending urgent legislative reforms.",
        "International observers questioned the fairness of the election citing restrictions on media and political opposition.",
        "The cabinet reshuffle brought several new faces into senior positions signaling a shift in policy priorities.",
        "Public sector workers announced strike action after talks with the government over pay awards collapsed completely.",
        "The opposition criticized the government's foreign aid cuts as damaging to the country's international reputation.",
        "A cross-party agreement was reached on healthcare funding providing a rare example of political cooperation.",
        "The election campaign focused heavily on economic issues as both major parties competed for working-class support.",
        "Whistleblowers revealed classified documents showing government surveillance programs operating without proper oversight.",
        "The foreign minister issued a formal diplomatic protest over the expulsion of the country's ambassador abroad.",
        "Youth voter registration surged ahead of the election driven by campaigns on social media platforms.",
        "Parliament debated emergency legislation giving authorities expanded powers to respond to the public health crisis.",
        "The government's austerity measures faced a legal challenge arguing they disproportionately impacted vulnerable groups.",
    ],

    "sport": [
        "The football team secured the championship title after a dramatic last-minute winner in the season finale.",
        "An Olympic gold medalist announced retirement from competitive athletics after a distinguished international career.",
        "The tennis grand slam produced several upsets as highly seeded players fell to younger talented opponents.",
        "A world record was broken in the swimming competition with the athlete finishing two seconds under the previous mark.",
        "The cricket match ended in a surprising draw after the home team staged a remarkable batting revival.",
        "Transfer window activity intensified as top football clubs competed aggressively to sign the most talented players.",
        "The rugby union team stormed to victory in the international fixture with a dominant performance throughout.",
        "Controversy erupted at the race after a collision between two leading drivers triggered a multi-car incident.",
        "The marathon runner completed the course in an astonishing time setting a new world record for the event.",
        "A young golfer made history by becoming the youngest winner of a major championship at nineteen years old.",
        "The basketball team reached the finals for the first time in franchise history after defeating the top seed.",
        "Doping allegations emerged against several athletes casting a shadow over the international athletics championship.",
        "The boxing world title fight produced a stunning knockout victory in the seventh round of the contest.",
        "Stadium infrastructure upgrades were announced as the city prepares to host the upcoming major sporting event.",
        "A sports governing body introduced new rules aimed at increasing competition and reducing financial dominance.",
        "The cycling team dominated the mountain stages of the tour putting their leader firmly in contention overall.",
        "An injury crisis hit the squad ahead of the crucial championship match reducing their selection options severely.",
        "The coach was dismissed following a run of poor results that left the team stranded in the relegation zone.",
        "Ticket demand for the final exceeded all previous records with millions of fans attempting to secure seats.",
        "The sports federation announced significant prize money increases to attract the world's best athletes to compete.",
        "A veteran player announced their retirement bringing an end to an incredible career spanning two decades.",
        "The national team qualified for the tournament after a nervy playoff victory over their regional rivals.",
        "Video assistant referee decisions continue to divide opinion among fans players and coaches in top-flight football.",
        "The athlete's remarkable comeback story after career-threatening injury inspired millions of young people worldwide.",
        "Women's sport received record television viewership numbers as interest in female competitions continues growing.",
        "The sports academy unveiled new training facilities to develop the next generation of elite young talent.",
        "A contentious penalty decision changed the course of the match sparking fierce debate among spectators and pundits.",
        "The league announced new financial fair play regulations to create a more level competitive playing field.",
        "An underdog team caused a major upset defeating the defending champions in a memorable cup competition.",
        "The international tournament drew record global audiences as the sport continues expanding its worldwide appeal.",
        "Player welfare concerns were raised following a spate of serious injuries affecting multiple top leagues simultaneously.",
        "The sports brand signed a record endorsement deal with the highest-paid athlete in the sport's history.",
        "Grassroots funding was increased to help develop sporting talent from less privileged communities across the country.",
        "The referees' union threatened industrial action over safety concerns and increasing abuse from players and fans.",
        "A controversial transfer involving enormous fees reignited debate about financial sustainability in professional sport.",
        "The governing body suspended a prominent team for multiple salary cap violations discovered during an investigation.",
        "Weather conditions disrupted the outdoor competition forcing organizers to reschedule several key events.",
        "The sports psychologist explained the mental resilience required to compete at the highest international level.",
        "New performance data analytics are transforming how coaches prepare athletes and develop tactical game plans.",
        "The disabled athlete's gold medal performance moved audiences worldwide and sparked discussion about inclusive sport.",
    ],

    "tech": [
        "The technology giant unveiled its latest smartphone featuring breakthrough camera technology and longer battery life.",
        "Artificial intelligence tools are increasingly being integrated into everyday business applications and workflows.",
        "A major cybersecurity breach exposed the personal data of millions of customers raising serious privacy concerns.",
        "The semiconductor shortage continues to affect production of consumer electronics and automotive vehicles globally.",
        "Quantum computing reached a new milestone as researchers demonstrated stable qubit operations at room temperature.",
        "The social media platform announced algorithm changes designed to reduce the spread of misinformation online.",
        "Electric vehicle manufacturers are racing to develop solid-state batteries with higher energy density and safety.",
        "A controversial facial recognition system was deployed by authorities sparking civil liberties debates in parliament.",
        "The telecommunications company launched its nationwide fifth generation network covering major urban centers.",
        "Robotics technology is transforming warehouse logistics with automated systems replacing traditional manual processes.",
        "Data privacy regulations tightened globally as governments responded to growing public concerns about tech companies.",
        "The open source software community released a major update improving performance and security across platforms.",
        "Venture capital investment in clean technology startups reached record levels as climate urgency drives innovation.",
        "Augmented reality glasses moved closer to mainstream adoption as display technology improved dramatically.",
        "The search engine company faced regulatory scrutiny over alleged monopolistic practices in digital advertising.",
        "Machine learning algorithms are being used to accelerate drug discovery and clinical trial design processes.",
        "Cloud computing providers reported massive revenue growth as businesses accelerated their digital transformation.",
        "A major software update caused widespread system failures affecting thousands of businesses around the world.",
        "The tech startup raised significant venture capital funding to expand its artificial intelligence platform globally.",
        "Internet connectivity gaps between urban and rural populations remain a significant challenge for digital equality.",
        "Autonomous vehicle testing expanded to new cities as developers work to commercialize self-driving technology.",
        "Blockchain technology found new applications beyond cryptocurrency including supply chain and contract management.",
        "The virtual reality headset sold out within hours of launch demonstrating strong consumer appetite for immersive tech.",
        "Privacy-focused browsers gained market share as users sought alternatives to data-hungry mainstream platforms.",
        "A significant security vulnerability was discovered in widely used software requiring urgent patches from developers.",
        "The space technology company successfully launched a constellation of satellites to provide global internet coverage.",
        "Generative tools are enabling new forms of creative expression while raising copyright and authenticity questions.",
        "The technology sector faces growing pressure to reduce its substantial environmental footprint and energy consumption.",
        "Digital payments surpassed cash transactions for the first time in several major economies last year.",
        "A social network designed for professional communities announced new features to improve content discovery.",
        "Quantum encryption promises to revolutionize secure communications but faces significant implementation challenges.",
        "The software company's operating system update introduced controversial features that users rejected in large numbers.",
        "Wearable health monitors are generating vast amounts of data creating opportunities and challenges for healthcare.",
        "The gaming industry surpassed film and music combined in revenue making it the largest entertainment sector.",
        "Satellite imagery analyzed by machine learning revealed new insights about global deforestation rates and patterns.",
        "An antitrust case against the major technology platform could reshape digital markets and competition globally.",
        "Cybercriminals using ransomware targeted critical infrastructure including hospitals and power distribution networks.",
        "The programming language gained rapid adoption among developers for its performance safety and modern syntax.",
        "Edge computing is enabling faster data processing for internet of things devices reducing latency significantly.",
        "Technology companies invested heavily in research to develop more energy-efficient computing architectures this year.",
    ],
}

def generate_dataset(output_path: str, variations: int = 3):
    """Generate dataset CSV with articles and their categories."""
    rows = []

    for category, articles in ARTICLES.items():
        for article in articles:
            rows.append({"text": article, "category": category})

    # Shuffle for good measure
    random.seed(42)
    random.shuffle(rows)

    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    with open(output_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=['text', 'category'])
        writer.writeheader()
        writer.writerows(rows)

    counts = {}
    for row in rows:
        counts[row['category']] = counts.get(row['category'], 0) + 1

    print(f"Dataset generated: {output_path}")
    print(f"Total articles: {len(rows)}")
    for cat, count in sorted(counts.items()):
        print(f"  {cat}: {count}")

    return len(rows)


if __name__ == '__main__':
    generate_dataset('dataset/bbc_news.csv')
