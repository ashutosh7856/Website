/**
 * Campus photos for the colleges in the directory: each college record's own
 * banner (CollegeDetails.bannerUrl, the photo at the top of its college page).
 * The college list endpoint carries only logos, so the predictor hero card
 * looks the photo up here by collegeId. A college missing from this map, or a
 * photo that fails to load, gets the card's compact layout without a photo.
 */
export const COLLEGE_COVERS: Readonly<Record<string, string>> = {
  "AIT_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/AIT_PUNE/banner/AIT_PUNE_banner_20250829_134142_banner.jpeg",
  "BIMM_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/colleges/BIMM_PUNE,BIMM_PUNE/banner/banner_1755169845362.jpeg",
  "BITSSM_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/BITSSM_MUMBAI/banner/BITSSM_MUMBAI_banner_20250830_085349_Birla%20Institute%20of%20Technology%20and%20Science%20School%20of%20Management%20banner.jpg",
  "CCEFW_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/CCEFW_PUNE/banner/CCEFW_PUNE_banner_20250830_112734_banner.jpeg",
  "CEP_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/CEP_PUNE/banner/CEP_PUNE_banner_20250829_102656_coep.jpg",
  "DJSCE_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/DJSCE_MUMBAI/banner/DJSCE_MUMBAI_banner_20250830_120721_banner.jpeg",
  "DMS_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/DMS_PUNE/banner/DMS_PUNE_banner_20250831_081012_Department%20of%20Management%20Sciences%20%28PUMBA%29%20LOGO%20BANNER.jpg",
  "GRCE_NAGPUR": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/GRCE_NAGPUR/banner/GRCE_NAGPUR_banner_20250830_102731_1495458304php9bU94P.png",
  "IIMN_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/IIMN_MUMBAI/banner/IIMN_MUMBAI_banner_20250830_075949_Indian%20Institute%20of%20Management%20Nagpur%20banner.jpg",
  "IIM_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/IIM_PUNE/banner/IIM_PUNE_banner_20250819_091001_Indra%20banner.jpg",
  "ISBM_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/ISBM_PUNE/banner/ISBM_PUNE_banner_20250831_065512_International%20School%20of%20Business%20%26%20Media%20banner.jpg",
  "JBIMS_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/JBIMS_MUMBAI/banner/JBIMS_MUMBAI_banner_20250830_082232_Jamnalal%20Bajaj%20Institute%20of%20Management%20Studies%20BANNER.jpg",
  "KSIMSR_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/KSIMSR_MUMBAI/banner/KSIMSR_MUMBAI_banner_20250830_181400_K.J.%20Somaiya%20Institute%20of%20Management%20Studies%20and%20Research%20banner.jpg",
  "MPSTME_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/MPSTME_MUMBAI/banner/MPSTME_MUMBAI_banner_20250830_123209_1697529530phpPLUO7S.jpeg",
  "MUICT_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/MUICT_MUMBAI/banner/MUICT_MUMBAI_banner_20250829_102553_1570175420php5jG8OJ.jpeg",
  "NMIMS_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/NMIMS_MUMBAI/banner/NMIMS_MUMBAI_banner_20250830_084138_Narsee%20Monjee%20Institute%20of%20Management%20Studies%20banner.jpg",
  "RAIT_NAVI_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/RAIT_NAVI_MUMBAI/banner/RAIT_NAVI_MUMBAI_banner_20250830_101625_banner.jpeg",
  "SCFMHRD_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/SCFMHRD_PUNE/banner/SCFMHRD_PUNE_banner_20250830_090412_Symbiosis%20Centre%20for%20Management%20%26%20Human%20Resource%20Development%20banner.jpg",
  "SIBM_PUNE": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/SIBM_PUNE/banner/SIBM_PUNE_banner_20250830_084732_Symbiosis%20Institute%20of%20Business%20Management%20banner.jpg",
  "SJIMR_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/SJIMR_MUMBAI/banner/SJIMR_MUMBAI_banner_20250830_081850_S.P.%20Jain%20Institute%20of%20Management%20and%20Research%20banner.jpg",
  "SJMSM_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/SJMSM_MUMBAI/banner/SJMSM_MUMBAI_banner_20250830_083259_Shailesh%20J.%20Mehta%20School%20of%20Management%20banner.jpg",
  "SPIT_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/SPIT_MUMBAI/banner/SPIT_MUMBAI_banner_20250829_133644_SPIT-Mumbai.webp",
  "TISS_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/TISS_MUMBAI/banner/TISS_MUMBAI_banner_20250830_080603_Tata%20Institute%20of%20Social%20Sciences%20banner.jpg",
  "VJTI_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/VJTI_MUMBAI/banner/VJTI_MUMBAI_banner_20250829_125528_banner.jpeg",
  "VNIT_NAGPUR": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/VNIT_NAGPUR/banner/VNIT_NAGPUR_banner_20250829_115614_1488194201php7AWx13.jpeg",
  "WIMDR_MUMBAI": "https://storage.googleapis.com/procounsellor-71824.firebasestorage.app/college/WIMDR_MUMBAI/banner/WIMDR_MUMBAI_banner_20250829_100211_Welingkar%20Institute%20of%20Management%20Development%20%26%20Research%20banner.jpg",
};
