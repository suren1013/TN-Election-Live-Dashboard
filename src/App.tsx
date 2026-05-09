/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  RefreshCw, 
  Search, 
  Filter, 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  ChevronDown,
  LayoutGrid,
  Info,
  MapPin,
  X,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- CONFIGURATION ---
const CONFIG = {
  refreshInterval: 60000,
  apiUrl: "https://elections-v3-gcs-json.news18.com/feed/en/as/results-live.json",
  totalSeats: 234,
  majorityMark: 118,
  voterTurnout: "85.1%"
};

// --- PARTY DATA ---
const ALLIANCES: Record<string, { name: string, color: string, parties: string[] }> = {
  TVK: { name: "TVK", color: "#F4A261", parties: ["TVK"] },
  SPA: { name: "SPA (DMK+)", color: "#E63946", parties: ["DMK", "INC", "VCK", "CPI", "CPI(M)", "CPIM", "MDMK", "IUML"] },
  AIADMK_PLUS: { name: "AIADMK+", color: "#2A9D8F", parties: ["AIADMK", "PMK", "DMDK", "AMMK", "BJP"] },
  NTK: { name: "NTK", color: "#84cc16", parties: ["NTK"] },
  OTHERS: { name: "Others", color: "#888888", parties: ["IND", "OTH"] }
};

const PARTY_COLORS: Record<string, string> = {
  "DMK": "#E63946",
  "INC": "#E63946",
  "VCK": "#E63946",
  "CPI": "#E63946",
  "CPI(M)": "#E63946",
  "CPIM": "#E63946",
  "MDMK": "#E63946",
  "IUML": "#E63946",
  "AIADMK": "#2A9D8F",
  "PMK": "#2A9D8F",
  "DMDK": "#2A9D8F",
  "AMMK": "#2A9D8F",
  "TVK": "#F4A261",
  "NTK": "#84cc16",
  "BJP": "#2A9D8F",
  "IND": "#888888",
  "OTH": "#888888"
};

// --- TYPES ---

interface Constituency {
  id: number;
  name: string;
  district: string;
  leadingCandidate: string;
  party: string;
  margin: number;
  status: 'Won' | 'Leading' | 'Counting' | 'Pending';
  votePercentage: number;
}

interface PartyScore {
  party: string;
  won: number;
  leading: number;
  total: number;
  percentage: number;
  color: string;
}

const PARTY_LOGOS: Record<string, string> = {
  'DMK': 'https://upload.wikimedia.org/wikipedia/commons/1/1b/Indian_election_symbol_rising_sun.svg',
  'AIADMK': 'https://upload.wikimedia.org/wikipedia/commons/7/71/Indian_Election_Symbol_Two_Leaves.svg',
  'BJP': 'https://upload.wikimedia.org/wikipedia/commons/7/78/Logo_of_the_Bharatiya_Janata_Party.svg',
  'INC': 'https://upload.wikimedia.org/wikipedia/commons/6/6c/Indian_National_Congress_hand_logo.svg',
  'NTK': 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Naam_Tamilar_Katchi_Flag.png',
  'TVK': 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Indian_Election_Symbol_Whistle.png',
};

const PartyIcon = ({ party, className = "w-4 h-4" }: { party: string, className?: string }) => {
  const normalizedParty = party.replace('+', '').trim();
  const color = PARTY_COLORS[party] || '#888';
  
  if (PARTY_LOGOS[normalizedParty]) {
    return <img src={PARTY_LOGOS[normalizedParty]} alt={party} className={`${className} object-contain`} referrerPolicy="no-referrer" />;
  }
  
  if (party === 'DMK' || party.includes('DMK+')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke={color}>
        <circle cx="12" cy="12" r="4" fill={color} />
        <path d="M12 2v2m0 16v2m8-10h2M2 12h2m13.07-7.07l1.42 1.42m-13 13l1.42 1.42m10.15 0l1.42-1.42M4.93 4.93l1.42 1.42" strokeLinecap="round" />
      </svg>
    );
  }
  if (party === 'AIADMK' || party.includes('AIADMK+')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill={color}>
        <path d="M12 22C10 18 6 15 3 13c1.5-2 5-3 8 0 1-1.5 2.5-1.5 4-1 1-2.5 3-4 6-3-2 3-5 5-8 5-1 3-2 6-1 8z" />
      </svg>
    );
  }
  if (party === 'TVK') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill={color}>
        <path d="M12 2l3 7h7l-5.5 4 2.5 7.5L12 16.5 5 20.5 7.5 13 2 9h7z"/>
      </svg>
    );
  }
  if (party === 'BJP') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill={color}>
        <path d="M12 22s-4-3-4-8c0-3 2-4 4-7 2 3 4 4 4 7 0 5-4 8-4 8zM12 14c-3 0-6-1-8-4 4-3 7 1 8 4zM12 14c3 0 6-1 8-4-4-3-7 1-8 4z" />
      </svg>
    );
  }
  if (party === 'NTK') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke={color} strokeLinecap="round">
        <path d="M12 2v20M8 6c2 2 4 1 4 4M16 10c-2 2-4 1-4 4M8 14c2 2 4 1 4 4" />
      </svg>
    );
  }
  if (party === 'INC') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke={color}>
        <path d="M9 13V5a2 2 0 014 0v8M13 13V4a2 2 0 014 0v9M17 14V7a2 2 0 014 0v10a8 8 0 01-16 0V9a2 2 0 014 0v5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill={color}>
      <circle cx="12" cy="12" r="8" />
    </svg>
  );
}

const AnimateNumber = ({ value, className }: { value: number, className?: string }) => {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={className}
    >
      {value.toLocaleString()}
    </motion.span>
  );
};

// --- CONSTITUENCY NAMES (234) ---
const CONSTITUENCY_LIST = [
  "Gummidipoondi", "Ponneri", "Tiruttani", "Thiruvallur", "Poonamallee", "Avadi", "Maduravoyal", "Ambattur", "Madavaram", "Thiruvottiyur",
  "Dr. Radhakrishnan Nagar", "Perambur", "Kolathur", "Villivakkam", "Thiru-Vi-Ka-Nagar", "Egmore", "Harbour", "Chepauk-Thiruvallikeni", "Thousand Lights", "Anna Nagar",
  "Virugampakkam", "Saidapet", "T. Nagar", "Mylapore", "Velachery", "Sholinganallur", "Alandur", "Sriperumbudur", "Pallavaram", "Tambaram",
  "Chengalpattu", "Thiruporur", "Cheyyur", "Maduranthakam", "Uthiramerur", "Kancheepuram", "Arakkonam", "Sholingur", "Katpadi", "Ranipet",
  "Arcot", "Vellore", "Anaicut", "Kilvaithinankuppam", "Gudiyattam", "Vaniyambadi", "Ambur", "Jolarpet", "Tirupattur", "Chengam",
  "Tiruvannamalai", "Kilpennathur", "Kalasapakkam", "Polur", "Arani", "Cheyyar", "Vandavasi", "Gingee", "Mailam", "Tindivanam",
  "Vanur", "Villupuram", "Vikravandi", "Tirukkoyilur", "Ulundurpettai", "Rishivandiyam", "Sankarapuram", "Kallakurichi", "Gangavalli", "Attur",
  "Yercaud", "Omalur", "Mettur", "Edappadi", "Sankari", "Salem (West)", "Salem (North)", "Salem (South)", "Veerapandi", "Rasipuram",
  "Senthamangalam", "Namakkal", "Paramathi Velur", "Tiruchengodu", "Kumarapalayam", "Erode (East)", "Erode (West)", "Modakkurichi", "Perundurai", "Bhavani",
  "Anthiyur", "Gobichettipalayam", "Bhavanisagar", "Udhagamandalam", "Gudalur", "Coonoor", "Mettupalayam", "Avanashi", "Tiruppur (North)", "Tiruppur (South)",
  "Palladam", "Sulur", "Kavundampalayam", "Coimbatore (North)", "Coimbatore (South)", "Singanallur", "Kinathukadavu", "Pollachi", "Valparai", "Udumalaipettai",
  "Madathukulam", "Dharapuram", "Kangayam", "Palani", "Oddanchatram", "Athur", "Nilakottai", "Natham", "Dindigul", "Vedasandur",
  "Aravakurichi", "Karur", "Krishnarayapuram", "Kulithalai", "Manapaarai", "Srirangam", "Tiruchirappalli (West)", "Tiruchirappalli (East)", "Tiruverumbur", "Lalgudi",
  "Manachanallur", "Musiri", "Thuraiyur", "Perambalur", "Kunnam", "Ariyalur", "Jayankondam", "Tittakudi", "Vriddhachalam", "Neyveli",
  "Panruti", "Cuddalore", "Kurinjipadi", "Bhuvanagiri", "Chidambaram", "Kattumannarkoil", "Sirkazhi", "Mayiladuthurai", "Poompuhar", "Sarkazhi",
  "Nagapattinam", "Kilvelur", "Vedaranyam", "Thiruthuraipoondi", "Mannargudi", "Thiruvarur", "Nannilam", "Thiruvidaimarudur", "Kumbakonam", "Papanasam",
  "Thiruvaiyaru", "Thanjavur", "Orathanadu", "Pattukkottai", "Peravurani", "Gandarvakottai", "Viralimalai", "Pudukkottai", "Thirumayam", "Alangudi",
  "Aranthangi", "Karaikudi", "Tiruppattur (Sivagangai)", "Sivagangai", "Manamadurai", "Melur", "Madurai East", "Sholavandan", "Madurai North", "Madurai South",
  "Madurai Central", "Madurai West", "Tirupparankundram", "Tirumangalam", "Usilampatti", "Andipatti", "Periyakulam", "Bodinayakanur", "Cumbum", "Rajapalayam",
  "Srivilliputhur", "Sattur", "Sivakasi", "Virudhunagar", "Aruppukkottai", "Tiruchuli", "Paramakudi", "Tiruvadanai", "Ramanathapuram", "Mudukulathur",
  "Vilathikulam", "Thoothukkudi", "Tiruchendur", "Srivaikuntam", "Ottapidaram", "Kovilpatti", "Sankarankovil", "Vasudevanallur", "Kadayanallur", "Tenkasi",
  "Alangulam", "Tirunelveli", "Ambasamudram", "Palayamkottai", "Nanguneri", "Radhapuram", "Kanniyakumari", "Nagercoil", "Colachel", "Padmanabhapuram",
  "Vilavancode", "Killiyoor", "Bargur", "Krishnagiri", "Veppanahalli", "Hosur", "Thalli", "Denkanikottai",
  "Royapuram", "Palacode", "Pennagaram", "Dharmapuri", "Pappireddippatti", "Harur"
];

const MAPPED_SEATS = [1,5,10,17,2,0,3,6,11,18,12,7,4,8,13,19,31,25,20,14,9,15,21,37,36,38,32,26,22,16,23,27,43,40,39,41,44,33,28,24,29,34,67,59,48,45,42,46,49,51,35,30,141,147,69,68,70,60,54,47,50,52,55,61,134,136,142,80,75,72,71,73,76,62,56,53,57,63,125,133,135,137,100,93,86,81,77,74,78,82,87,64,58,65,114,119,126,138,143,104,102,101,94,88,83,79,84,89,95,112,66,115,120,127,139,144,148,227,108,105,103,106,96,90,85,91,97,116,113,117,121,128,140,145,149,151,228,109,107,110,191,98,92,99,129,122,118,123,130,154,146,150,152,230,229,111,192,183,177,173,170,166,131,124,132,157,156,155,153,198,193,187,185,184,178,174,171,167,163,161,159,158,199,194,188,186,189,179,175,172,168,164,162,160,231,195,190,196,205,180,176,181,169,165,217,197,212,209,206,182,201,200,202,218,215,213,207,204,203,232,219,216,214,211,208,225,223,220,221,222,226,224,233,210];

const generateBaseData = (): Constituency[] => {
  return CONSTITUENCY_LIST.map((name, index) => {
    return {
      id: index + 1,
      name,
      district: "Tamil Nadu",
      leadingCandidate: "Pending",
      party: "OTH",
      margin: 0,
      status: 'Pending',
      votePercentage: 0
    };
  });
};

const ConstituencyMap = ({ data, onSelect }: { data: Constituency[], onSelect: (c: Constituency) => void }) => {
  const TN_ROWS = [
    { count: 4, offset: 16 }, { count: 5, offset: 15 }, { count: 7, offset: 13 },
    { count: 7, offset: 12 }, { count: 9, offset: 10 }, { count: 10, offset: 9 },
    { count: 12, offset: 7 }, { count: 13, offset: 6 }, { count: 15, offset: 4 },
    { count: 17, offset: 2 }, { count: 18, offset: 1 }, { count: 19, offset: 0 },
    { count: 17, offset: 1 }, { count: 16, offset: 1 }, { count: 13, offset: 2 },
    { count: 12, offset: 3 }, { count: 10, offset: 4 }, { count: 9, offset: 5 },
    { count: 7, offset: 6 }, { count: 6, offset: 6 }, { count: 5, offset: 6 },
    { count: 2, offset: 7 }, { count: 1, offset: 8 }
  ];

  let idx = 0;
  return (
    <div className="flex-1 overflow-visible custom-scrollbar p-6 bg-black/20 flex flex-col items-center">
      <div className="flex flex-col gap-1 items-start mr-auto ml-auto mt-4 mb-4 shrink-0">
        {TN_ROWS.map((row, r) => {
          const rowSeats = MAPPED_SEATS.slice(idx, idx + row.count).map(id => data[id]);
          idx += row.count;
          return (
            <div key={r} className="flex gap-1 shrink-0">
              {Array.from({ length: row.offset }).map((_, i) => (
                <div key={`offset-${i}`} className="w-4 h-4 md:w-5 md:h-5 shrink-0 pointer-events-none" />
              ))}
              {rowSeats.map((seat, cIdx) => {
                // Check if seat exists and map accordingly. If not valid, default to pending.
                const validSeat = seat || { id: 0, name: "Pending", party: "OTH", status: "Pending", margin: 0, votePercentage: 0, leadingCandidate: "Pending", district: "Tamil Nadu" };

                const isLeftEdge = cIdx < 3;
                const isRightEdge = cIdx > rowSeats.length - 4;
                const horizontalClass = isLeftEdge ? 'left-0' : (isRightEdge ? 'right-0' : 'left-1/2 -translate-x-1/2');

                return (
                <div
                  key={validSeat.id}
                  onClick={() => onSelect(validSeat)}
                  className="w-4 h-4 md:w-5 md:h-5 shrink-0 rounded-[2px] cursor-pointer relative group transition-transform hover:scale-150 hover:z-50 hover:ring-2 ring-white"
                  style={{ backgroundColor: validSeat.status === 'Pending' ? '#333' : (PARTY_COLORS[validSeat.party] || '#555') }}
                >
                  <div className={`absolute ${r < 12 ? 'top-full mt-2' : 'bottom-full mb-2'} ${horizontalClass} z-[9999] w-[240px] bg-[#111] border border-white/20 rounded-lg shadow-2xl p-4 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity flex flex-col gap-2`}>
                    <div className="flex items-center justify-between text-[10px] uppercase font-bold text-[#888]">
                      <span>{validSeat.id.toString().padStart(3, '0')}</span>
                      <span>{validSeat.district}</span>
                    </div>
                    <div className="text-base font-black text-white leading-tight">{validSeat.name}</div>
                    
                    {validSeat.status === 'Pending' ? (
                      <div className="text-xs text-[#888] font-bold mt-2">Result not available / Pending</div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between border-t border-white/10 pt-2 mt-1">
                           <div>
                             <div className="text-[10px] text-[#888] font-bold uppercase">{validSeat.status === 'Won' ? 'Winning Candidate' : 'Leading Candidate'}</div>
                             <div className="text-sm font-bold text-white mt-0.5">{validSeat.leadingCandidate}</div>
                           </div>
                           <div className="text-right pl-2">
                             <div className="text-[10px] text-[#888] font-bold uppercase">Vote Share</div>
                             <div className="text-sm font-black mt-0.5" style={{ color: PARTY_COLORS[validSeat.party] || '#fff' }}>{validSeat.votePercentage}%</div>
                           </div>
                        </div>

                        <div className="flex items-center gap-3 mt-1 bg-white/5 rounded p-2 border border-white/5">
                           <PartyIcon party={validSeat.party} className="w-6 h-6 shrink-0" />
                           <div className="flex flex-col">
                             <span className="text-xs font-bold" style={{ color: PARTY_COLORS[validSeat.party] || '#fff' }}>{validSeat.party}</span>
                             <span className="text-[10px] font-bold text-[#4ade80] uppercase tracking-wider">Margin: +{validSeat.margin.toLocaleString()}</span>
                           </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )
        })}
      </div>
      <div className="mt-8 text-[10px] font-mono text-[#666] text-center border border-[#333] px-3 py-1 rounded-full">
        Tamil Nadu Map View • 234 Assembly Seats
      </div>
    </div>
  );
}

export default function App() {

  const [apiParties, setApiParties] = useState<{party: string, won: number, leading: number}[]>([]);
  const [data, setData] = useState<Constituency[]>(generateBaseData());
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterParty, setFilterParty] = useState("All");
  const [filterAlliance, setFilterAlliance] = useState("All");
  const [selectedConstituency, setSelectedConstituency] = useState<Constituency | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'map'>('map');
  const [expandedAlliances, setExpandedAlliances] = useState<Record<string, boolean>>({});
  const [sortConfig, setSortConfig] = useState<{ key: keyof Constituency, direction: 'asc' | 'desc' } | null>(null);

  const requestSort = (key: keyof Constituency) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Fetch logic
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(CONFIG.apiUrl);
      if (!response.ok) throw new Error("API error");
      
      const json = await response.json();
      
      if (json && json.data && Array.isArray(json.data.assembly)) {
        const tnData = json.data.assembly.find((a: any) => a.shortState === "TN");
        if (tnData && Array.isArray(tnData.parties)) {
          
          const newApiParties = tnData.parties.map((p: any) => ({
            party: p.partyAbbr,
            won: p.win,
            leading: p.lead
          }));
          
          setApiParties(newApiParties);

          // Flatten the party wins and leads into discrete slots
          let allSlots: { party: string, status: string }[] = [];
          tnData.parties.forEach((p: any) => {
             for (let i = 0; i < p.win; i++) {
               allSlots.push({ party: p.partyAbbr, status: "Won" });
             }
             for (let i = 0; i < p.lead; i++) {
               allSlots.push({ party: p.partyAbbr, status: "Leading" });
             }
          });
          
          setData(prev => {
            const nextData = [...prev];
            // Sort to ensure highest seats appear contiguous (or keep as is)
            allSlots.forEach((slot, idx) => {
              if (idx < nextData.length) {
                nextData[idx] = {
                  ...nextData[idx],
                  party: slot.party,
                  status: slot.status as 'Won' | 'Leading' | 'Counting' | 'Pending',
                  leadingCandidate: "Candidate " + (idx + 1)
                };
              }
            });
            // Those unassigned get 'Pending'
            for (let idx = allSlots.length; idx < nextData.length; idx++) {
              nextData[idx] = {
                ...nextData[idx],
                party: "OTH",
                status: "Pending",
                leadingCandidate: "Pending"
              };
            }
            return nextData;
          });

          setLastUpdated(new Date());
          setCountdown(60);
          setError(null);
          return; // Successful real data update
        }
      }
      
      throw new Error("Invalid format");
    } catch (err) {
      console.warn("External fetch failed. Awaiting live data.", err);
      // We don't use simulation. Just show awaiting data message if needed.
      setError("Results not live yet or format issue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // Fetch initial data immediately
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          fetchData();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute Stats
  const partyScores = useMemo(() => {
    return apiParties.map(p => ({
      party: p.party,
      won: p.won,
      leading: p.leading,
      total: p.won + p.leading,
      percentage: Number(((p.won + p.leading) / CONFIG.totalSeats * 100).toFixed(1)),
      color: PARTY_COLORS[p.party] || '#888888'
    })).filter(p => p.total > 0).sort((a, b) => b.total - a.total);
  }, [apiParties]);

  const allianceScores = useMemo(() => {
    return Object.entries(ALLIANCES).map(([id, alliance]) => {
      const total = partyScores
        .filter(p => alliance.parties.includes(p.party))
        .reduce((sum, p) => sum + p.total, 0);
      const won = partyScores
        .filter(p => alliance.parties.includes(p.party))
        .reduce((sum, p) => sum + p.won, 0);
      const leading = partyScores
        .filter(p => alliance.parties.includes(p.party))
        .reduce((sum, p) => sum + p.leading, 0);
      return { id, ...alliance, total, won, leading, color: alliance.color, name: alliance.name };
    }).filter(a => a.total > 0).sort((a, b) => b.total - a.total);
  }, [partyScores]);

  const stats = useMemo(() => {
    const declared = partyScores.reduce((sum, p) => sum + p.won, 0);
    const stillCounting = partyScores.reduce((sum, p) => sum + p.leading, 0);
    return { declared, stillCounting };
  }, [partyScores]);

  const filteredConstituencies = useMemo(() => {
    let result = data.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesParty = filterParty === "All" || c.party === filterParty;
      const allianceEntry = Object.entries(ALLIANCES).find(([, a]) => a.parties.includes(c.party));
      const matchesAlliance = filterAlliance === "All" || (allianceEntry && allianceEntry[1].name === filterAlliance);
      
      // If not searching/filtering, hide entirely pending items to avoid cluttering the list
      const showPending = searchTerm !== "" || filterParty !== "All" || filterAlliance !== "All";
      const isPending = c.status === "Pending";
      
      if (isPending && !showPending) return false;
      
      return matchesSearch && matchesParty && matchesAlliance;
    });

    if (sortConfig !== null) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        let comparison = 0;
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
          comparison = aValue - bValue;
        }

        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [data, searchTerm, filterParty, filterAlliance, sortConfig]);

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#e0e0e0] selection:bg-[#E63946] selection:text-white p-4 md:p-6 font-sans">
      
      {error && (
        <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-[#FF6B00] text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl glass border-none"
          >
            <AlertTriangle size={18} />
            <span className="font-medium text-sm">{error}</span>
          </motion.div>
        </AnimatePresence>
      )}

      {selectedConstituency && (
        <AnimatePresence>
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedConstituency(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-dark p-8 shadow-2xl border-white/20"
            >
              <button 
                onClick={() => setSelectedConstituency(null)}
                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full text-[#999]"
              >
                <X size={20} />
              </button>

              <div className="space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#999] uppercase tracking-[2px]">Constituency Details</span>
                  <h2 className="text-3xl font-extrabold tracking-tight">{selectedConstituency.name}</h2>
                  <p className="text-xs text-[#999] opacity-60">ID: {selectedConstituency.id.toString().padStart(3, '0')} • District: {selectedConstituency.district}</p>
                </div>

                {selectedConstituency.status === 'Pending' ? (
                  <div className="bg-[#111] p-6 rounded-xl border border-white/5 flex flex-col justify-center items-center text-center">
                     <Clock className="w-8 h-8 text-[#555] mb-2" />
                     <span className="text-sm font-bold text-[#999]">Result Pending</span>
                     <p className="text-xs text-[#777] mt-1">Data for this constituency is not yet available.</p>
                  </div>
                ) : (
                  <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#111] p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                      <span className="text-[10px] text-[#999] font-bold uppercase block mb-1">Status</span>
                      <div className="flex items-center gap-2">
                         <span className={`w-2 h-2 rounded-full ${selectedConstituency.status === 'Won' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                         <span className="text-lg font-bold">{selectedConstituency.status}</span>
                      </div>
                    </div>
                    <div className="bg-[#111] p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                      <span className="text-[10px] text-[#999] font-bold uppercase block mb-1">Margin</span>
                      <span className="text-lg md:text-xl font-mono font-bold text-[#4ade80]">+{selectedConstituency.margin.toLocaleString()}</span>
                    </div>
                    <div className="bg-[#111] p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                      <span className="text-[10px] text-[#999] font-bold uppercase block mb-1">Vote Share</span>
                      <span className="text-lg md:text-xl font-mono font-bold text-white">{selectedConstituency.votePercentage}%</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center">
                          <PartyIcon party={selectedConstituency.party} className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white uppercase tracking-wider">{selectedConstituency.party} ({selectedConstituency.status === 'Won' ? 'Winning' : 'Leading'})</div>
                          <div className="text-xs text-[#999]">{selectedConstituency.leadingCandidate}</div>
                        </div>
                      </div>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PARTY_COLORS[selectedConstituency.party] }} />
                    </div>
                  </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </AnimatePresence>
      )}

      <div className="max-w-7xl mx-auto space-y-4">
        
        {/* 1. HEADER */}
        <header className="glass h-auto min-h-[70px] flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tighter uppercase">
              Tamil Nadu <span className="text-[#E63946]">2026</span>
            </h1>
            <div className="flex items-center gap-2 text-xs font-bold text-[#E63946] px-2 py-1 bg-red-500/10 rounded">
              <div className="pulse" />
              LIVE COUNTING
            </div>
          </div>
          
          <div className="flex flex-col md:items-end justify-center">
            <div className="text-[10px] text-[#999] uppercase tracking-wider">Next Refresh in {countdown}s</div>
            <div className="text-xs font-semibold flex items-center gap-2">
              {lastUpdated.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {lastUpdated.toLocaleTimeString()}
              <button 
                onClick={() => fetchData()}
                disabled={loading}
                className="ml-2 p-1 hover:bg-white/10 rounded transition-all disabled:opacity-50"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
        </header>

        {/* MAJORITY TRACKER */}
        <section className="glass p-6 space-y-4 relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-end gap-2 relative z-10">
            <div>
              <span className="text-2xl md:text-3xl font-extrabold text-[#F4A261]">
                {allianceScores[0]?.name} <AnimateNumber value={allianceScores[0]?.total || 0} />
              </span>
              <span className="text-sm text-[#999] ml-3">Projected Majority</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#999] uppercase tracking-wider">
              {allianceScores.slice(1, 4).map((a, i, arr) => (
                <span key={a.id}>
                  {a.name} <AnimateNumber value={a.total} />
                  {i < arr.length - 1 && <span className="mx-2 opacity-30">•</span>}
                </span>
              ))}
            </div>
          </div>

          <div className="majority-bar-container bg-white/5 h-8 rounded-full overflow-hidden flex relative">
            {allianceScores.map((alliance) => (
              <motion.div 
                key={alliance.id}
                initial={{ width: 0 }}
                animate={{ width: `${(alliance.total / CONFIG.totalSeats) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full relative z-10"
                style={{ backgroundColor: alliance.color }}
              />
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* MAIN CONTENT - LEFT SIDE (Scoreboard) */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* SCOREBOARD */}
            <section className="glass flex flex-col h-full bg-gradient-to-b from-white/[0.03] to-transparent relative">
              <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                <h2 className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#999]">Alliance Scoreboard</h2>
                <div className="flex items-center gap-2"><div className="w-[1px] h-3 bg-white/30" /><span className="text-[9px] font-bold text-white/40 uppercase">118 Mark</span></div>
              </div>

              {/* LEGEND GRID */}
              <div className="grid grid-cols-2 gap-2 px-6 py-3 border-b border-white/10 bg-white/[0.01]">
                {Object.entries(ALLIANCES).map(([id, a]) => (
                  <div key={id} className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: a.color }} />
                    <span className="text-[8px] font-bold text-[#777] uppercase truncate">{a.name}</span>
                  </div>
                ))}
              </div>

              <div className="overflow-y-auto custom-scrollbar flex-1 max-h-[350px] relative">
                {/* 118 Mark Vertical Line */}
                <div className="absolute top-0 bottom-0 left-[50.4%] w-[1px] border-l border-dashed border-white/10 z-0 pointer-events-none" />

                <div className="flex flex-col relative z-10">
                  <AnimatePresence mode="popLayout">
                    {allianceScores.map((p) => {
                      const isExpanded = expandedAlliances[p.id];
                      return (
                        <motion.div 
                          key={p.id} 
                          layout 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col border-b border-white/5 bg-transparent"
                        >
                          <div 
                            className="flex items-center hover:bg-white/5 transition-colors group relative px-6 py-3 cursor-pointer"
                            onClick={() => setExpandedAlliances(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                          >
                            <div className="w-28 shrink-0 flex items-center gap-2">
                              <PartyIcon party={p.parties[0]} className="w-4 h-4 shrink-0" />
                              <span className="font-bold text-xs truncate" style={{ color: p.color }}>{p.name}</span>
                            </div>
                            <div className="flex-1 flex justify-center text-[10px] font-mono opacity-50">
                              W: <AnimateNumber value={p.won} />
                            </div>
                            <div className="flex-1 flex justify-center text-[10px] font-mono text-[#4ade80]">
                              L: <AnimateNumber value={p.leading} />
                            </div>
                            <div className="w-16 text-right flex items-center justify-end gap-2">
                              <AnimateNumber value={p.total} className="text-sm font-extrabold" />
                              {p.parties.length > 1 && (
                                <svg className={`w-3 h-3 text-[#666] transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              )}
                              {p.parties.length <= 1 && <div className="w-3 h-3" />}
                            </div>
                            <div 
                              className="absolute bottom-0 left-0 h-[1.5px] opacity-0 group-hover:opacity-20 transition-all" 
                              style={{ 
                                width: `${Math.min(100, (p.total / CONFIG.majorityMark) * 100)}%`, 
                                backgroundColor: p.color 
                              }} 
                            />
                          </div>

                          {/* Expanded Parties */}
                          <AnimatePresence>
                            {isExpanded && p.parties.length > 1 && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden bg-black/20"
                              >
                                {partyScores
                                  .filter(ps => p.parties.includes(ps.party) && ps.total > 0)
                                  .map(ps => (
                                    <div key={ps.party} className="flex items-center px-6 py-2 text-[#888]">
                                      <div className="w-28 shrink-0 flex items-center gap-2 pl-4">
                                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ps.color }} />
                                        <span className="font-medium text-[10px] truncate">{ps.party}</span>
                                      </div>
                                      <div className="flex-1 flex justify-center text-[9px] font-mono opacity-50">
                                        W: <AnimateNumber value={ps.won} />
                                      </div>
                                      <div className="flex-1 flex justify-center text-[9px] font-mono opacity-80">
                                        L: <AnimateNumber value={ps.leading} />
                                      </div>
                                      <div className="w-16 text-right text-[10px] font-bold pr-[20px]">
                                        <AnimateNumber value={ps.total} />
                                      </div>
                                    </div>
                                  ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
              <div className="p-4 border-t border-white/10 space-y-3 bg-white/[0.02]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" size={14} />
                  <input 
                    type="text" 
                    placeholder="Quick Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-[#E63946] transition-colors text-white placeholder:text-[#444]"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" size={14} />
                  <select 
                    value={filterAlliance}
                    onChange={(e) => setFilterAlliance(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-[10px] font-bold uppercase tracking-wider text-white focus:outline-none focus:border-[#E63946] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="All" className="bg-[#0f0f0f] text-white">All Alliances</option>
                    {Object.values(ALLIANCES).map(a => (
                      <option key={a.name} value={a.name} className="bg-[#0f0f0f] text-white">
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* MAIN CONTENT - RIGHT SIDE (Constituency List / Map) */}
          <div className="lg:col-span-8 flex flex-col lg:min-h-[700px]">
            <section className={`glass flex flex-col flex-1 bg-gradient-to-b from-white/[0.03] to-transparent ${viewMode === 'map' ? 'overflow-visible' : 'overflow-hidden'}`}>
              <div className="flex items-center justify-between px-6 py-3 bg-white/5 border-b border-white/10">
                <div className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#999]">Constituencies</div>
                <div className="flex bg-black/40 p-1 rounded border border-white/10">
                  <button onClick={() => setViewMode('table')} className={`px-4 py-1.5 rounded-sm text-[10px] font-bold uppercase transition-colors ${viewMode === 'table' ? 'bg-[#E63946] text-white shadow' : 'text-[#888] hover:text-white'}`}>Table</button>
                  <button onClick={() => setViewMode('map')} className={`px-4 py-1.5 rounded-sm text-[10px] font-bold uppercase transition-colors flex items-center gap-1 ${viewMode === 'map' ? 'bg-[#E63946] text-white shadow' : 'text-[#888] hover:text-white'}`}>Map</button>
                </div>
              </div>
              
              {viewMode === 'table' ? (
                <>
                  <div className="grid grid-cols-[50px_1.5fr_1.5fr_1fr_1fr] px-6 py-3 bg-white/2 border-b border-white/10 font-bold text-[11px] uppercase tracking-wider text-[#999] select-none">
                    <span className="cursor-pointer hover:text-white" onClick={() => requestSort('id')}>
                      #{sortConfig?.key === 'id' ? (sortConfig.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                    </span>
                    <span className="cursor-pointer hover:text-white" onClick={() => requestSort('name')}>
                      Constituency{sortConfig?.key === 'name' ? (sortConfig.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                    </span>
                    <span className="cursor-pointer hover:text-white" onClick={() => requestSort('leadingCandidate')}>
                      Leading Candidate{sortConfig?.key === 'leadingCandidate' ? (sortConfig.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                    </span>
                    <span className="text-right cursor-pointer hover:text-white" onClick={() => requestSort('margin')}>
                      Margin{sortConfig?.key === 'margin' ? (sortConfig.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                    </span>
                    <span className="text-center cursor-pointer hover:text-white" onClick={() => requestSort('status')}>
                      Status{sortConfig?.key === 'status' ? (sortConfig.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                    </span>
                  </div>
                  
                  <div className="overflow-y-auto custom-scrollbar flex-1">
                    <AnimatePresence mode="popLayout">
                      {filteredConstituencies.map((c) => (
                        <motion.div 
                          key={c.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={() => setSelectedConstituency(c)}
                          className="grid grid-cols-[50px_1.5fr_1.5fr_1fr_1fr] px-6 py-4 text-xs border-b border-white/2 items-center hover:bg-white/10 transition-all cursor-pointer group"
                        >
                          <span className="text-[#666] font-mono group-hover:text-white transition-colors">{c.id.toString().padStart(3, '0')}</span>
                          <span className="font-extrabold text-white group-hover:text-[#E63946] transition-colors">{c.name}</span>
                          
                          {c.status === 'Pending' ? (
                            <>
                              <span className="text-[#999] opacity-60 font-medium italic col-span-2">Pending / Not Available</span>
                              <div className="text-center">
                                <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-sm bg-gray-500/20 text-[#aaa] border border-gray-500/30">
                                  {c.status}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              <span className="text-[#999] font-medium flex items-center gap-1.5 truncate pr-2">
                                <PartyIcon party={c.party} className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{c.leadingCandidate} <span className="text-[9px] opacity-40 ml-1">({c.party})</span></span>
                              </span>
                              <span className="text-right font-mono font-bold text-[#4ade80]">
                                 +<AnimateNumber value={c.margin} />
                              </span>
                              <div className="text-center">
                                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-sm ${
                                  c.status === 'Won' ? 'bg-green-500 text-black' :
                                  'bg-yellow-500/10 text-[#facc15] border border-yellow-500/20'
                                }`}>
                                  {c.status}
                                </span>
                              </div>
                            </>
                          )}
                        </motion.div>
                      ))}
                      {filteredConstituencies.length === 0 && (
                        <div className="px-6 py-20 text-center text-[#999] italic text-sm">
                          No matching constituencies found.
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <ConstituencyMap data={data} onSelect={setSelectedConstituency} />
              )}
            </section>
          </div>
        </div>

        {/* 5. STATS BAR FOOTER */}
        <footer className="grid grid-cols-2 md:grid-cols-4 gap-[1px] p-[1px] bg-white/10 glass overflow-hidden">
          <div className="bg-[#0f0f0f] p-4 flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] text-[#999] font-bold uppercase tracking-widest">Total Seats</span>
            <span className="text-xl font-extrabold">{CONFIG.totalSeats}</span>
          </div>
          <div className="bg-[#0f0f0f] p-4 flex flex-col items-center justify-center gap-1 group hover:bg-white/[0.02] transition-colors">
            <span className="text-[10px] text-[#999] font-bold uppercase tracking-widest">Results Declared</span>
            <span className="text-xl font-extrabold text-[#4ade80]"><AnimateNumber value={stats.declared} /></span>
          </div>
          <div className="bg-[#0f0f0f] p-4 flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] text-[#999] font-bold uppercase tracking-widest">Voter Turnout</span>
            <span className="text-xl font-extrabold">{CONFIG.voterTurnout}</span>
          </div>
          <div className="bg-[#0f0f0f] p-4 flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] text-[#999] font-bold uppercase tracking-widest">Precedence</span>
            <span className="text-xl font-extrabold" style={{ color: allianceScores.length > 0 ? allianceScores[0].color : '#F4A261' }}>
              {allianceScores.length > 0 ? `${allianceScores[0].name.toUpperCase()} LEAD` : 'AWAITING'}
            </span>
          </div>
        </footer>

        <p className="text-center text-[10px] text-[#999] py-4 uppercase tracking-[2px]">
          Tamil Nadu Election Commission • Official Live Tracker • 2026
        </p>

      </div>
    </div>
  );
}
