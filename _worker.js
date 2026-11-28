const sitemapPath = /^\/sitemap-(?:id|en|ms|fr|es|laboratorium)(?:-\d{2})?\.xml$/;
const templatePrefix = /^---\r?\nlayout: null\r?\n---\r?\n\{%- assign o = site\.github\.url -%\}\{%- if site\.url and site\.url != empty -%\}\{%- assign o = site\.url \| append: site\.baseurl -%\}\{%- endif -%\}\{%- assign o = o \| replace_first: 'http:\/\/', 'https:\/\/' -%\}/;

const languages = ['id', 'en', 'ms', 'fr', 'es'];
const detailPage = /^\/(berita-detail|produk|laboratorium|parfum-(?:lokal|designer|niche|timur-tengah))(?:\.html)?$/;
const resourceIntegrity = {
  "katalog-arunalab-2-data.json": [1000920,"m5HtJcW5FQ5oqA3672ZCfpH8kDrZgQQp9Z/Vn8FPAuMgtWoaPfAgX9MXRzKxJFCdqFUMudtHx7hQwhLkrLQdzA=="],
  "katalog-arunalab-data.json": [979537,"5WullJUuigi92uiD/Kml/iS8xu1dZrKz1P/8kcV5oOxczH7BFwHTQ531KrTrgcUmI5HpLXdprT9lLNHu4i2Puw=="],
  "katalog-awanlab-2-data.json": [677025,"KtBjLwcHmwvWsYcQjI0fv1cI1G7D2bXP8DC4/tcXMRJNooEFBV8L0TyZKjsA+AdTi3Z7ykAHBqxKT2xp3736Sw=="],
  "katalog-awanlab-data.json": [689529,"pvQfX9kp3WQBJYo5X1FHD9pgY0bAsi8pNcPpioBh6BZ/mPmlvZCHtpjzfrsN+MlH6HzrgaUm5QbIyY3LWJpREQ=="],
  "katalog-batulab-2-data.json": [688133,"5+rXjwkIt9butrJ6JZOMx2ZHIndlSHioN08CZq2q+Wyw3fbolJ71f/yVa4y4P1PaimUshvLnM1SeeADRvQ6EZQ=="],
  "katalog-batulab-data.json": [680505,"3SVRKoqD8TeNXRN6eT3FVErWuWZ3yh/cqT4S0secCQAvI9kTuwPJuOESlbODmolNtzdM1XwqGMPg1ncJBxgWGw=="],
  "katalog-bayulab-2-data.json": [1020054,"wOoYK8BDhBG38M0KVWYwvr5ZDNzs50ypCWcEr8WYDVkSen1E0BxEJeTjatzlLZW4pkcKce+l02f96F3Y7pSWyw=="],
  "katalog-bayulab-data.json": [1034004,"hoDIy5+7AoXNnzOR9QvgjkOB6a1e+CEzvkmcbB53alGkHyTOhhjNhWSUVy+2Gy/XYbZf5k2H8ig3BDIL0fIlVw=="],
  "katalog-bumilab-2-data.json": [674293,"6q8TRfsHh4Fbh4FLBb3xghD321qFsh19G2/EYBrbd9hYvxstEzrd39yn/AJwot1br0iydECVKIfATKDBsq6KqQ=="],
  "katalog-bumilab-data.json": [1319935,"Ujh1ww8n7D9LzcdXR63Ib5QhIT11wkN+L4ktrhFYwRXOSsH1kTUnXAxS5J3cyJmRS5Uh775Yo6UXIR4sX/ZdNg=="],
  "katalog-cahayalab-2-data.json": [690441,"oKkPh9Q+ZTxrOMJPm/D+zZwdYUeMfD9FXE+b/Vko6u2XuhYUGgLyenmWXFt8IGqSE+HyEApt9ybckHsMF21xoA=="],
  "katalog-cahayalab-data.json": [678701,"zFMrZpqr0OmDg5uesGT/XSQsr2Qz4lQmXDnxnM1NKSfP8OEI2w82vy/AAiOXAPN2YXuHouDl617jpNq7NtXywQ=="],
  "katalog-daunalab-2-data.json": [674037,"KeOr+RIahe5qyC8Uy4x6P26P8a/0jT5X8v+/Kyb/nANyMgAGXucBL+dxZUp09ioXJFFyRWqG644XDvUkBajlXg=="],
  "katalog-daunalab-data.json": [675813,"uG0rPWkMW/lTOgA5sVV9IgebzXOhbv4hVQyMyabe9OnBP6j/MA5PlIxwyxlsxwUtchUkwflSsjmDv7IYmXoOfQ=="],
  "katalog-embunlab-2-data.json": [674985,"bv/EHDFDhXVuoHuTagyRJ/NsAtJ4xzq8IFHtGL8dGiKPsBnh43m4EVwgXTZ1wgVQ6c7StIH+DRNNPoxnUPvHgA=="],
  "katalog-embunlab-data.json": [1264889,"tQMUpTDbMnFEODGJL4f/jtImsVRjYH9hpGtxiZh9fI6M0KMG4+mLf4bOYn3AphvMQbZdzCn7MVMVFYth1ELePw=="],
  "katalog-hutanlab-2-data.json": [679833,"ZxAT3jpPGYE1WN1Q3NJ+3OgIP+ujsRmg6jAhjyC2PSzrRKnEnFZm0TYf3EFItTJmFTJBxsrR4Vs45vxPoOvpMw=="],
  "katalog-hutanlab-data.json": [685365,"k356sL7PREqzKaTkCxTRGnvPdHhUMnJIuqGyJJ7ZA4lOQRSNkqqAtNdp/ewBdLvv0oRuE4p+pFavctjEW7HbjA=="],
  "katalog-jam-data.json": [1122414,"/DjyTeTXjF/s3W4OT09MiFgsMmtaQ2WPTOQok3IZUXR7OiBRfkl9xbFEEnqoFNN3D7nkMJdO0OtU1s3K1Uhj7A=="],
  "katalog-jamlab-data.json": [1244386,"yol9A2JDoABQ1zkBdNefCXYVJ+vowV5nafTN4o4KNz4DDrJMRpRnh2g3gsvCnqldxeyu2cSiJMR3P2dDwe9Pxg=="],
  "katalog-jendelalab-2-data.json": [679129,"LFFLgtwMlHxTAfiZWyrCz0+uElb8Ho6oiAt1KtABJpMY+3M2Xd0HL61TDHTyPwWtx3CtzLhodysnURMNnG8Syw=="],
  "katalog-jendelalab-data.json": [680317,"aOMAeFfAFtfXME1tdPB+bH7MLiEvO4aD+Rcw2SFjf0oX2NCdlLmIUdIUV69lv5M+6BWf8HeSmhc/PoojNKMYiw=="],
  "katalog-kapaslab-2-data.json": [677877,"+AVNmiJvRZrbLqSAT9WtTFA6nzxYpUyXU2Tjcjm/FcxQBthwS+1LuJipIiNG7xf7aPRyaAgCLBATS6Q95jfLcw=="],
  "katalog-kapaslab-data.json": [679397,"WZKhnwADdBsl2IiYimilfxVR80seXwIdU6St/dYkrOqReu2plL5GHxehX05/NQ2JGLJZF3HkkL7amHtB8wXk4w=="],
  "katalog-kayulab-2-data.json": [686609,"2HUpL93oFuJPPC5aCawi47a4UTezwyjspODpK1HtZPfn19CSCGrsQDABb7L8c5qjfLO3cS7Tr7IjHx8QIFijsA=="],
  "katalog-kayulab-data.json": [678125,"FwZqKVkWcr+vdJZcrUlqff8e5bseI2DQXD1nFoTjUcfNLQSU903Bra1NRCq1AJsgK0O+XrXf1AIBAnWa1DInxw=="],
  "katalog-kursilab-data.json": [1197462,"4jTHJnrtZSsaZItuLiwwJBDvq6tY96W/Dat3QtH5y9gG5/aNf1khhSb+kxQ4m4FOngVkmxcnidY/cQnOp8zrCQ=="],
  "katalog-langitlab-2-data.json": [678861,"Akb5gvDlMs/JStksG2tlodfzt8XLHMnW/m0NrRIE0iLyEhx0s9+gq1X5MmuTGA/w/1FltSc5xfWyIIOYxTLNHA=="],
  "katalog-langitlab-data.json": [682757,"o9H3G+6k64IRg/t3WKBT0IwH/q4zs+F3GpK09P8NmnS5bWPTr/pZnbx5021G8B/oB/ertJe6aOPgN0A8+tWQFQ=="],
  "katalog-mentarilab-2-data.json": [673953,"Irwf0CUVfxT7HA14I7cgy7a2Y3XX9XJvDQ0gMQCiGDkHhnBmgMiJmzZqFQgV7NXqqpLq0+dAPtVa/CuJAUl+eA=="],
  "katalog-mentarilab-data.json": [677057,"c82aEpKdWP5Hyw8Dc0JRgFdIkXGwtPwsW+EVYtFzfYuKibnI4acBuMirjLw2A1r1hIpwvZPb/jlJrh7KF3HAcw=="],
  "katalog-ombaklab-2-data.json": [1408431,"vCCtsiqE2gVplxAU/7g31nNIZfNBKXH++xI719Z6x8M6NNUiKBIBrLA6XVmOaiUbbFl+bp6+EbR2qNBnHtb8VQ=="],
  "katalog-ombaklab-data.json": [1367434,"fWvqmOlwHuNl1UoNBUaMBKuUdxQxCQ48CrE9ruwtQD1Zk38fD8e3m5dIjsmp7QWy4ulEIAnzgQYQumToV5VOqQ=="],
  "katalog-parfum-data.json": [1099598,"DR44pyZIIOfXH+jiFwDGdwBLwq0GDWCsIMFxlFHCMxQfMPfWNjwl4qt3ONV+G3123iPc4TUPtLCn6DJF+L0r5Q=="],
  "katalog-pijarlab-2-data.json": [1348455,"db4FfAmIn/L7sNeJ67I/7YcdNqgCj4TTSmP4Sj5YSDNR/MTH+Y0Vf1DqKG6mKfY8FUtXG/uF+WdVZaVnS1okkw=="],
  "katalog-pijarlab-data.json": [1050408,"dzdh8Je/Mw+yN6WiF7eKOqbYs6Lc4nOCVo4AKC/jKtilpEzhI5VDybTC5ea4kKZE2H7196lLIzPV77yRVi2FBw=="],
  "katalog-rantalab-2-data.json": [982686,"jOk7i4Py6vyq9lx8o7936WEqXRbLccIWB1WrqC16tIHQ/+CPbDwTT/ofiSy82QtoHNyHswvkEOWoV+2UFbyAvg=="],
  "katalog-rantalab-data.json": [1210135,"/ZKgioxODS58AJRaihjzbE5PI3IoJ6Hb13yBhDGVrrIg9pvO7I7LGtKorzR50CqST8XiamuUx0BwOSs1MhDqhg=="],
  "katalog-tubelab-data.json": [1111650,"Y5/u08f1Nx7lon+y3+sSZC6boMZt3VXXLSkC2AdSWwzfIUeMX4NWu46v+alE8yyR5GfXPCRhI56yUskzA4sBuQ=="],
  "katalog-ularlab-2-data.json": [755953,"gWP0qTp2lrxbgDTkPK2ZHiHIDUrN5uSSrLsU/gA263Pohjw9PREH5ruqB+edKUyOSJqaB3FnBAt8TgSpDB4swA=="],
  "katalog-ularlab-data.json": [678141,"2w7layObZWZVuI6AoW0Af6lBcKVcYs8WznjJ1smMTwh71ENPjuk87xBXX0SdjxDDuQlqh9tLbjPqubFTcS6/BQ=="],
  "katalog-wifilab-data.json": [1136422,"FwyNSHy8FKlBsaE3FSq3VPm1s1P+iSDJFzOfCnMByyz206VCvgpmsZnUiFGE0iqhnGHjW7Z3dJcfCnMZVMDZeg=="],

  "indeks-pengetahuan.json": [
    1741846,
    "vvkpGPkWzOiPn+TAS3wP+w94Ep2FSrH1+aR68QPJb1h+J+899EKI4RlRYL2tRGbUC6BVGQmAP2SkPxwDAqomlQ=="
  ],
  "katalog-parfum-lokal.json": [
    1096450,
    "w3A0jAj0M3pDLZ1J0OPEZSiVc197wAMef1W5iOIx4+y0uV5HPDdXPze0lWVF4TVzCQzqs266l3iLgj9H/xxRew=="
  ],
  "teks-berita-detail.json": [
    1867273,
    "WwCcspMfsnu9Nm2Tm/0dNP35xVOJTK8Cjol5k3v4Lr0275gkmm9UenL1fTMVBQvVY+2U9kd2StLDrncFdHVSUg=="
  ],
  "bahasa-detail-produk.json": [
    310737,
    "DSUWM2pswmDh7pj4ZcHOOtihUoG+XFIa8SXk4sMYEGtHVfIw9zynAck/CU9g8KOt8Rv5G3mHa+yBmf6mJ7/5qw=="
  ],
  "teks-laboratorium.json": [
    787722,
    "jZF/lz0MgbR6vU6UKBKkK9Oce8Qh46HZUsvDT0WEghgGOfD3pE07rJJrEcl8//gmJpKIVr+UyBKs6aArwEcCnQ=="
  ],
  "bahasa-katalog-parfum.json": [
    637634,
    "kqKJ4TJpGXQOnLM4TFDLMqdl0F5y14EWNDDYJ9nYBGD58lN0qJFAdyKdY9qGO+SztzMG91IPD64pKS5WDQgbVQ=="
  ],
  "bahasa-pelengkap.json": [
    1786182,
    "53fo1/HOsv65Inbeljbe6L5kK2evpIRtGjiPA43XYUxpI9ufHmWWrOikGJtJkrxMM20V+4Tz84L/aS4psXG8jQ=="
  ],
  "katalog-laboratorium-tambahan-01.json": [1889633, "MF8TW4nkb6e87HBzkEQ630sJjXjvQaj1hzmp2x8IAjMNPujBaWg94uWddOB8SRTQbjMOIXLEL1SztiuLTPREKA=="],
  "katalog-laboratorium-tambahan-02.json": [945225, "/88oUEsuEyVqeSmKyogr6gPeq3XpZxzizqXy4Bt4aZVHlNEJcVLNYS/B+oI3QBE090b8sl4Ky0OTdBrcI48Pqg=="],
  "katalog-laboratorium-tambahan-02b.json": [956328, "dMLewj8FT0S7gHWaT0AnZHbEFfuRbf3W9TiKpX6nBGlja2Q9Jrbb9bjRe4NIW/7Vkvx3tKfXkjim3RWK22Aa0Q=="],
  "katalog-laboratorium-tambahan-03.json": [953306, "lx0E7ZKmR1r8KuB1C6bIXbyCGi/RB1IGf4MsuCUEZPgIWyEt8I4JCds+QpooTMLOvg07By59x14cTQWlzZ2pcg=="],
  "katalog-laboratorium-tambahan-04.json": [
    920594,
    "KiYOdZWLSr8l8TWYdVHJ7rfPvR96eYQrd/VUeVYKwpXKXjCSm3i7n6xWmU8gPS7/3yMZaWq4ViDq8gYzLCicQA=="
  ],
  "katalog-laboratorium-tambahan-05.json": [
    921870,
    "gPIUfVt+/stBgxrqFE4yw/tpGY7kFZInyF7RZKwaYYwFe+jPFG9FOzNZsW1E5d/MdbdeFjNNRmg+EEmzlHaOIg=="
  ],
  "katalog-laboratorium-hutanlab-01.json": [1641926, "wpRxruFOplZgTxicWh8jPLvrK6ZQYmtJTcT5uxG+rGEVY7lC9YNvu7eGF1OvPY+QuGRQo1DXP+XyPDWDziKWxQ=="],
  "katalog-laboratorium-hutanlab-02.json": [1416754, "TgDM1eezGBltwsHmoG1ZCvDH2+DZXHCb2T5QfLB/iSBtSPzIpcBaVd8+DhfmwlPsNXHEYfFgF4qyP9vmiguTGw=="],
  "katalog-laboratorium-ombaklab.json": [597956, "rUmQRnMNn1feuFPdJIWFtz+7QYIHBKW1uUrGTAHqT4jfaRLBamar+wndrMft97ZA9jJi4UQx6t3hkgV2crz4rQ=="],
  "katalog-laboratorium-mentarilab-01.json": [1447124, "d6+OswcUVBJrVQqAusI2UoWD1WlxQjayztIsdM13zvjWG+YxCOzVuttPFHJokg6Ypz0oeLQ31yWLGOhBjLQoBg=="],
  "katalog-laboratorium-mentarilab-02.json": [1430616, "kpBBKOzxg/cwHE8qDp9agIZbKlf9hM/K4mRaOge7C60O27+FFQsjwVV6F9QUKe6WtSkYg0BXxpPWLPvzjaOidQ=="],
  "katalog-laboratorium-langitlab-01.json": [1451397, "u/BIoflAFEmKdRS9PYlaGWsKvprM42778DyFF9/GdWDlV2iz6QS6kqhliwvVFrNyU5FUYK3m2xcuuhHa3ZjuzA=="],
  "katalog-laboratorium-langitlab-02.json": [1429460, "FwUCddgBZeaX6kWDA1qsxF+2ZER7VDP4r/WqC0bXVkv+TKrqjpVb8K3VDSSXXa6MlY5+KY8qJam1X2I0jaL57Q=="],
  "katalog-laboratorium-kayulab-01.json": [1452233, "0GXHG4H4VRqPQPkOrMEw3/OoOfPHa5Wjy97cxV6fdK6MApu9SbxHaYLsYG7ghCzjS85tf6hGx9Of8nYDU4l1Mw=="],
  "katalog-laboratorium-kayulab-02.json": [1437284, "zx/MOxrmDhc01vzi/EHO71iKGYeqKbvyeB/AtT/jKHbMiOfM+OgsOwVj/AQvAVFsvy+09hyhdXpiaX4bqw/F5A=="],
  "katalog-laboratorium-kapaslab-01.json": [1453349, "d4mvBRrVtxxSPAXvshSyuBgIb+sb5KCRfIA/o4ARaNUwQVGz8jyUfUZPs9qVKZ4aObKBmvP87L8f7byMEkSh6w=="],
  "katalog-laboratorium-kapaslab-02.json": [1414141, "S6MysGtW5HXzU/5PMytCFyv2JRkDebhTBDHoxczLB6OKeuc66VOsxY8xaUudYP0DlWSCg5VBW6Wib3A5NVrU/g=="],
  "katalog-laboratorium-generated-01.json": [804287, "Z4MTq0KdnBdEfVDj7ND6RKe9Y3wdoC2GhHMZFeC7nAygsfRoCdesjlAvILT4pbKtCx4uraC40kNnKGNVaYp/YQ=="],
  "katalog-laboratorium.json": [
    1347319,
    "QdKy9fs9RwpIq3T/1P4lOb9vD1PGz3WXwXvJ4lTOSK1hW+nbgPKSWKyuAlx0pT45mIpE9FEhywaynrY0MWS6yw=="
  ],
  "katalog-detail-produk-02.json": [
    1004377,
    "MdMKQFAUKea80B8c+LEw1w0epdRBo7pGIfBRmxP0zYzESGV4PIp3ji5+wVIpZPke/hB7QWvgy+bGajbFJgZYHQ=="
  ],
  "katalog-detail-produk.json": [
    929421,
    "Hgue3SLY2X6ZhgSltb5Pli4xiEm+FR0jhK4Hbgcu4W0nc69u4yl6BgHLJCWvRAwuSEuoU9XP5q80UTaOlDjGZw=="
  ],
  "teks-parfum-lokal.json": [
    864305,
    "v4FYPxJh3Ifnc+tyJhypcIzzgdjVukAB7L67uSCOxyIB0bbQzXk61dsZEYCsqavmsNYpl5AF2lTFWUcumjzeqQ==",
    "TFCwEPQRIRBhIQEAQL0f4AGF/0/K1z8AAAAAJLgBAAgP8P8HAAAAgP8BAIAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEADhplXiDtBREFatRipCkdAkpAfXGASmTMRPpQBBWgIAOgjO4pFFhbdECwCYmcxAJQsOBokANVoBekIyCIUAAAAAAAAAAAAAADyPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4////////////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/P////////////////////////////////////8P"
  ],
  "teks-parfum-designer.json": [
    392161,
    "xQy+4yc+TkOdougIG0+7KPwC+hHzF9SJDb8HuFyksJPZzdnd/LrTBTTvn9n+e+to29huEHRtIFgwoHf+LSr0Gg==",
    "gIsMhwMOAASegAKAgACAHwB6AAAAAAAAAAAAmEUeALAAAAD4DwAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAACAIAAAkECIAAAJE1QAhAA5AAIEEQECIgADAshIAZwKQQCQQACkAAhAQHAjMUkASAiABgQoAMAQHAwQhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw/////z8="
  ],
  "teks-parfum-niche.json": [
    834709,
    "G4yxRpsKc98YVYENHUyVr2UwA2cdRGOe4wanxwXLhxSQ5KW63Xu5j98GmJ9HeML53R5Mm8OQKAXyNFUnRV3kmA==",
    "MAAAAAhgGEIAQHBPAAAAAP4AALABAADAP4AfQADg/wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP///////////////////////////////////////////////////////////////////////////////////x88AQIAJEQAgACACAEAABCEZUAAggjIIAAAAAAYAAABABEAAEACwQACaQIEgAAAAABABAQAHAABAABAEEDC//////////////8NwP//DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P8PAQ=="
  ],
  "teks-parfum-timur-tengah.json": [
    828569,
    "mU1KwEL51dKIgZW2fhp6fZRy3PCmI5w0NYOmDNVSRwkL42qUCkkXmVAD6gk1J7jZvRMO69MRNmglz9WbbFuO7Q==",
    "AiRDaACAxqkAHowwP0JgAAAAAAA0KMA/wF/gAwIAAEDwDwAA8P//fwD+j38QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAAeESgU4CaK5wlQuQSIKgaCCGgIRYhBoxmQWsmSIX2mARMhBGoKMAghMHpAZACrSuBwcHaYiCWyhKwJJkIAAAAAAAAAAAAAAAAAAAA8P////////////////////////8HAAAAAAAAAAAAAADw/v////////////////////////////////////////////////////8fAw=="
  ],
  "katalog-laboratorium-generated-02.json": [1606722,"I+dJHUyL5Ehn7xhXFG9ID7o3utY/NalGBMMYt/nBGUxIfCNffki4v3exGR1Gp5HxKKYyKvU+xZ8iPTzBIJbs8A=="],  "katalog-laboratorium-generated-03.json": [1686124,"SWbcYotr5P3fpzLDxLEJ70XdLWjC6kOaLMG4Vfv+62fWSm3BMNfzhm0XKeCMlbqGWzQO05ZUlNGbLQtEqLkhrQ=="],  "katalog-laboratorium-generated-04.json": [1645990,"MUtK2NkntEp7W7fZIU+/nLyXyLXwtjqoZbrJmJxv1a+rcW+CLfke+9MvFM1FWyP7KBrOXCd6Tf5qGKxB6WA3cQ=="],  "katalog-laboratorium-generated-05.json": [1550149,"mGQY3gSQoChHBT44265UWQLZB3HwUMEqagzU02tpG5f5Pq4GE1RM00p6VN3bhneLDz/5nBNBV03k+Aa/+urPsw=="],  "katalog-laboratorium-generated-06.json": [1549551,"bcAbDv3wNkqJTQR5+ya9Etn+Xk5OgSdi4rA19H601dC8m3aPyiHUbFYeagJE9Q5uGzCiVE+OeCIZWPtulraB4A=="],  "katalog-laboratorium-generated-07.json": [1548821,"la7ebZX0pL3afCzmkE4P1tRxiOML3iSH8V8kMWdYY4s58CeJL7vYyPLk87usFHirNY06j00QgaHWpdbejJqycQ=="],  "katalog-laboratorium-generated-08.json": [1545330,"h0Bs79B3ePmrNyaE0af/M+/83af9BgTntCWClz3nBl+xjoz3VsRBV0/ctn4BqFiOv7+wRW2XwCAUaRhkfIMtzA=="],  "katalog-laboratorium-generated-09.json": [1637388,"tQ7mxkeJCM3ozk6dytUfImkojcOluUQdZVnm5BHqinofHrgMibUNGBKshA+KC45hwan2U3bT1UUChBoyjpkqrQ=="],  "katalog-laboratorium-generated-10.json": [1715000,"x55F0Q1rNIEbHn57xA8yttgmH4vwT49KGgfD97lnphRoG0zBHFpFZ7mojwmvRY7bVg/u1E+fO/t2CBOmQpEWWQ=="],  "katalog-laboratorium-generated-11.json": [1721432,"97X4tG4csRXIZPmT61VqaxUfgbepHPgKXgc8WZXKHkY92ncnEAB9YsEL7+pXidX2NuLQ1Tn7BNF5EMJSyFifbg=="],  "katalog-laboratorium-generated-12.json": [1546612,"7dFUd7fD3T5KQYGCqH32RWD1YGejgrPluV/OYFDkDVEz3p8Fjy2IRFFZVMubyQKHrIxFsOuhYioafRTZiczEzw=="],  "katalog-laboratorium-generated-13.json": [1545905,"DyjOXPhbzmUDiQttujAqjOiLP6ItxcsHk5yC6OMEMicLFpGF9SASWix7SnxnUcHce/pqy72viLpya5Dadb2QDA=="],  "katalog-laboratorium-generated-14.json": [1560248,"vM/90dLFYUKeL+qZKYgAXi4iPJXrwO4RHPQhJOuuo6RYopgc9lM9JOafpwv8zfrTXntflZLY1AxXQynRrWAbKA=="],  "katalog-laboratorium-generated-15.json": [1560075,"PFJUbnp4fr5dN9zTGipLjwLw4y5hX07IfXUElpdHWGghcn1jpF2Tm8NKrdEn2TIoeyWEN8zk+vTNTzT9tvjmmQ=="],  "katalog-laboratorium-generated-16.json": [1553324,"bgT2dQiOljZSul5mLYGYrClgVWqtF8RTpITmscSSaasK6PJ4CrqiKtVPdapDH78T9Od66T+nCqFhgrv4MUj80A=="],  "katalog-laboratorium-generated-17.json": [1554933,"9UP5Ng5O+zU0k2JQqrSSCkj7qr9uXusJAwpBmGGl7autg6ftHoxJFKjd+AiE1rRcx9WDvEa3ZK+jz7hARCvNtg=="],  "katalog-laboratorium-generated-18.json": [1553669,"L7uwuaD463RImYSIgWY1Bt4lEautk6w6K5bDuYFAxr/Y3ZfBvKwaVDh44cW6/yxhg03/FXlqSsJ9HDP/kRun0w=="],  "katalog-laboratorium-generated-19.json": [1555174,"j7+wCB3c2xeb5pp09JD1WEv+jt80ASbRa/iG3HoQSLC0Vu8ScqQIE1fxSyTbLdlaLn+d3syeWLmIK0+2jxzwvQ=="],  "katalog-laboratorium-generated-20.json": [1552562,"Z1nW8pQN42GLVDjFe+Jc+FEAworoVaGIvPZMM3rz6YSzAd61HVvUpXo1BHObzLu2/rIzaBGnDiWs8XqPToIH8Q=="],  "katalog-laboratorium-generated-21.json": [1521876,"QXPVDb63pi0gGwArj8pxHG4qMw93joHCZFzmY1AEcZlkjYM+QjlggPp7UuYISRCjFguGanEUQ++XNGnzbgl2tQ=="],  "katalog-laboratorium-generated-22.json": [1378717,"rQq1049pKcCBtN0h6rYeXO6mQ+jRkGzxgtWFQ4JObKskRv389h4TYrLWY9jpUCOCSEAyT+7F12KShljwm/upuA=="],  "katalog-laboratorium-generated-23.json": [1386032,"v0JUj1cRdKzzRfoi7dOw7kTqSg0ox1v7QsprbLeMaaEJFHw/8rJMXslOj2QXV5RNPq98jIjRvMDWZ/KIDkIXmA=="],  "katalog-laboratorium-generated-24.json": [1508434,"vNAPNTNArVGMfbI+mnXeSwIEQMoBTLv1HmCTYTb5Ai910ClbqYOZTdVEQHAbpLOeryKnqLtFYKPHKNNGSNYM6g=="],  "katalog-laboratorium-generated-25.json": [1559853,"dhxDyTZg4jsOlF/jcXwgX0nX/CDavEuyWOxZYVU4wMAbhld2HczMjL8darEc7/4xiH2Kn/Uu9TfbELOJQ86jKw=="],  "katalog-laboratorium-generated-26.json": [1532481,"TBXuSUPV5JVzFbv5vVt28btuWX2brpoCJgpiHmKSi274nXngwC/ddsZ2i+h07TZy47dsfCSptGntnU7yU5TKHQ=="],  "katalog-laboratorium-generated-27.json": [1390648,"Gyrd/GPfHA877VMEcGgAtKwnNA0qT7fMsEBdoY9BNymRTkOiEmCWUnzEMInP0ieJsacOiXyNlUJTZVq4p4mpOA=="],  "katalog-laboratorium-generated-28.json": [1395085,"JuTnPlrcms6CZuOA2qvXNRbdgA9HwvQkOn4NcDIltTFN/dyTAqr5ODMDU2vRm0yXOsB6iUW2zOaZEcpwL2YRtQ=="],  "katalog-laboratorium-generated-29.json": [1543698,"cVyzIjd5VcD8mDHGrbgNLtH4iVhpcHwpz/wYueKlEWfqs5q+E+E7VMbHNRRuUFf79oBh2Q99o9Eui8vai+HAKA=="],  "katalog-laboratorium-generated-30.json": [1599524,"nk0FU/tOpGszruCwI81sJ2gatHfHoUdPbN5kANa6vBjw6l6wUkh/Ne+lmlVQFR/nGbBHCiWQW4pRkmljIj2R1g=="],  "katalog-laboratorium-generated-31.json": [1515248,"X+pOSs3aFIs4rZrq9acophAoEuwGcfOaqQWGsYflexxR8m13dTn8dnyqYcsoEsF/7mbxvdD7NaiEiKUKs95PFA=="],  "katalog-laboratorium-generated-32.json": [1522106,"PagRctTNrOZyOMimsOA0Oae2g2ea+3EFuac0Ieynzux8jEAIhuN2rqwaMEtR+2eDM89jEJA2VOvj3gM3aqOGVA=="],  "katalog-laboratorium-generated-33.json": [1571259,"Ae7a3qmhlqBSKdsTkyxi15aLBfQkjmYUhNCRuLfXdmP63C4GkbzqptJHVXb+8Dd36fY7Evp1ISpe6YHzudEaGw=="],  "katalog-laboratorium-generated-34.json": [1577920,"eKUH/1YoULfQmEzVnO3Rn+oWSpPqiQ0dlkUhGqROlUyzaY31bw8NyvtQxe3GI/NwuKwAig+l4AGWJws51Zsbgg=="],  "katalog-laboratorium-generated-35.json": [1542342,"jV74CTh5AlQFHHgAm8V/plRO4XYGJHVlrrTceZ+xCTIvvwgsyndEZlyJrjYGjnSf1HXjTj9rzEC8LzgtpVZyXA=="],  "katalog-laboratorium-generated-36.json": [1393229,"FXzKQklVw9JqHv7tiGNXJTyQWTpBSTvbE9SIgpLAEoLYrjszr/xLZWo0F9oL7p56a0DGGKYt0xfzV8/ovNTUhA=="],  "katalog-laboratorium-generated-37.json": [1362393,"F2PKrh0cUql+eJ7fYL4yYlOmCtczX/B9eWOrDVveRUDa+WHv0i8RpDfVKcen42lNYgkkUABXkz9y3YvfKxBAoQ=="],  "katalog-laboratorium-generated-38.json": [1455879,"4wzG/oAYjfKYgDdZprDppBn+l7HXwWw4tTGD+tazEA847qBPhd5xwbrVQHi9DVZeL3usIx0AFqwGXYRYwcfqLw=="],  "katalog-laboratorium-generated-39.json": [1553389,"D+ix+9gy22VLzS55VLnPWLbm1ZeWBtW9esMUrctDRrBA1JbWNdn6ABLIIeo2bBRGj2bDc+YtaEm04rXOVF93Jg=="],  "katalog-laboratorium-generated-40.json": [1546342,"GCQdr+9ObaY2X99UiAY5rEJdmvD+SxQ/UfE5891EQLgOUUP/xoBOGarjQbwNIybjs9BmwPuJXW4/eTfP1fWe3g=="],  "katalog-laboratorium-generated-41.json": [1389540,"tFzKbtTf3GVCFC6S7mhg6HXF+sJFf6pBTSBndXNDh0FuODPhjCJzPy7HcDGT0gePY0QpRQ4F5l4G+j+fBJLSdw=="],  "katalog-laboratorium-generated-42.json": [1368197,"HUgIS4JgktaZb5GWfe4513669vFz9Ud3II921aVl4opFREfua4kgaIMifGYmh+gr7qROFM+EucJIpNDZKRaS1g=="],  "katalog-laboratorium-generated-43.json": [680007,"VcHt/FI7E1Ie2rwhkX3wJ10NNLF2JwA1ChHtLYdGxAxbjBp/5EjheJ5nPwuxAPQvEyoPwPssQkHwKzGT9F8xyw=="],
};

// Only compact, verified public records survive the current request. No URL,
// user header, cookie, or active request stream is retained across requests.
const resourceCache = new Map();
// Visit each verified archive record independently. The largest compressed
// public catalog expands to 15 MB. Inflating it into one string and then
// retaining the parsed tree would unnecessarily multiply that cost.
async function visitArchive(value, format, visit, select) {
  if (value.encoding !== 'deflate-base64-v1' || !Number.isSafeInteger(value.size) || value.size < 2 || value.size > 16777216) {
    throw new Error('Invalid packaged JSON');
  }
  const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(value.data) : Uint8Array.from(atob(value.data), c => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const decoder = new TextDecoder('utf-8', {fatal:true});
  const dictionary = format === 'dictionary';
  const start = format === 'perfume' ? '"products":[' : dictionary ? '{' : '[';
  const separator = dictionary ? '],"' : '},{"id":';
  const end = format === 'perfume' ? '],"_deferredCards":' : dictionary ? '}' : ']';
  let buffer = '', started = false, finished = false, received = 0;
  const consume = fragment => {
    if (!select(fragment)) return false;
    if (dictionary) {
      // Each member in these verified archives has exactly one array of
      // strings. Its serialized value cannot contain an unescaped ]," token.
      const pair = JSON.parse('{' + fragment + '}');
      const key = Object.keys(pair)[0];
      return visit(key, pair[key]);
    }
    return visit(JSON.parse(fragment));
  };
  for await (const chunk of stream) {
    received += chunk.byteLength;
    if (received > value.size) throw new Error('Invalid decoded size');
    if (finished) continue;
    buffer += decoder.decode(chunk, {stream:true});
    if (!started) {
      const index = buffer.indexOf(start);
      if (index < 0) throw new Error('Unexpected archive prefix');
      buffer = buffer.slice(index + start.length);
      started = true;
    }
    let at, from = 0;
    while ((at = buffer.indexOf(separator, from)) >= 0) {
      if (consume(buffer.slice(from, at + 1))) return;
      from = at + 2;
    }
    buffer = buffer.slice(from);
    if (format === 'perfume') {
      const suffix = buffer.indexOf(end);
      if (suffix >= 0) { if (consume(buffer.slice(0, suffix))) return; buffer = ''; finished = true; }
    }
    if (buffer.length > 262144) throw new Error('Invalid archive record size');
  }
  if (received !== value.size) throw new Error('Incomplete archive');
  if (!finished) {
    buffer += decoder.decode();
    if (!buffer.endsWith(end)) throw new Error('Invalid archive suffix');
    consume(buffer.slice(0, -end.length));
  }
}
const verifiedPackages = new Map();
async function verifiedResource(env, origin, name) {
  if (!Object.hasOwn(resourceIntegrity, name)) throw new Error('Unknown public resource');
  if (verifiedPackages.has(name)) return verifiedPackages.get(name);
  const [size, digest] = resourceIntegrity[name];
  const response = await env.ASSETS.fetch(new Request(new URL(name, origin), {redirect: 'error'}));
  if (response.status !== 200 || !response.body || response.redirected) throw new Error('Public resource unavailable');
  const raw = new Uint8Array(size);
  const reader = response.body.getReader();
  let offset = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      if (offset + value.byteLength > size) {
        await reader.cancel();
        throw new Error('Invalid resource size');
      }
      raw.set(value, offset);
      offset += value.byteLength;
    }
  } finally { reader.releaseLock(); }
  if (offset !== size) throw new Error('Incomplete public resource');
  const sha = new Uint8Array(await crypto.subtle.digest('SHA-512', raw));
  if (btoa(String.fromCharCode(...sha)) !== digest) throw new Error('Resource integrity check failed');
  const payload = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(raw));
  // Keep only the compressed representation of reusable dictionaries.
  if (payload.encoding === 'deflate-base64-v1') verifiedPackages.set(name, payload);
  return payload;
}
function laboratoryGlossTitle(title, lang, gloss) {
  if (!gloss || lang === 'id') return title;
  const suffix = /\s+\(([^()]*)\)\s*$/u.exec(title);
  if (!suffix || !Object.hasOwn(gloss,suffix[1])) return title;
  const word = gloss[suffix[1]][['id','en','ms','fr','es'].indexOf(lang)];
  return typeof word === 'string' ? title.slice(0,suffix.index) + (word ? ' (' + word + ')' : '') : title;
}
let laboratoryGloss;
async function laboratoryTitle(env, origin, item, lang) {
  const title = asText(item.title);
  if (lang === 'id' || !title.endsWith(')')) return title;
  if (!laboratoryGloss) {
    const shard = await verifiedResource(env,origin,'katalog-laboratorium-generated-01.json');
    laboratoryGloss = shard.find(row => row.workbookDictionary)?.workbookDictionary?.gloss;
  }
  return laboratoryGlossTitle(title,lang,laboratoryGloss);
}
function generatedLabPreview(item, lang, locale, title) {
  const category=asText(locale.category||item.category), subcategory=asText(locale.subcategory||item.subcategory);
  const sku=asText(item.internalSku), source=asText(item.sourceProductId)||({id:'belum tersedia',en:'not listed',ms:'belum disenaraikan',fr:'non renseignée',es:'no indicada'}[lang]||'not listed');
  const image=asText(item.imageFile), price=item.price==null?null:Number(item.price), base=item.priceBase==null?null:Number(item.priceBase);
  const priceText=Number.isFinite(price)?new Intl.NumberFormat('id-ID').format(price):'';
  const verifiedMargin=Number.isFinite(base)&&Number(item.priceMarginPercent)===30;
  const pricing={
    id:priceText?(verifiedMargin?`Harga katalog Rp ${priceText} sudah mencakup margin 30% dan belum termasuk PPN serta ongkir.`:`Harga katalog tercantum Rp ${priceText} sebelum PPN dan ongkir. Data harga dasar pemasok dan margin rekod lama ini tidak tersedia untuk diverifikasi. Konfirmasi nilai akhir melalui penawaran sebelum transaksi.`):'Harga belum tercantum. Ajukan penawaran untuk memeriksa varian, jumlah, ketersediaan, dan biaya pengiriman sebelum memesan.',
    en:priceText?(verifiedMargin?`The catalogue price is IDR ${priceText}. It includes a 30% margin and excludes VAT and shipping.`:`The catalogue price is IDR ${priceText} before VAT and shipping. The supplier base price and margin for this legacy record are not available for verification. Confirm the final amount in a quotation before ordering.`):'No catalogue price is listed. Request a quotation to confirm the variant, quantity, availability, and delivery costs before ordering.',
    ms:priceText?(verifiedMargin?`Harga katalog ialah IDR ${priceText}. Harga ini merangkumi margin 30% dan tidak termasuk cukai serta penghantaran.`:`Harga katalog ialah IDR ${priceText} sebelum cukai dan penghantaran. Harga asas pembekal dan margin rekod lama ini tidak tersedia untuk disahkan. Sahkan jumlah akhir melalui sebut harga sebelum membuat pesanan.`):'Harga katalog belum disenaraikan. Minta sebut harga untuk mengesahkan varian, kuantiti, ketersediaan, dan kos penghantaran sebelum membuat pesanan.',
    fr:priceText?(verifiedMargin?`Le prix catalogue est de ${priceText} IDR. Il comprend une marge de 30 % et exclut la TVA ainsi que la livraison.`:`Le prix catalogue est de ${priceText} IDR hors TVA et livraison. Le prix de base fournisseur et la marge de cet ancien enregistrement ne sont pas disponibles pour vérification. Confirmez le montant final dans un devis avant la commande.`):'Aucun prix catalogue n’est indiqué. Demandez un devis pour confirmer la variante, la quantité, la disponibilité et les frais de livraison avant la commande.',
    es:priceText?(verifiedMargin?`El precio de catálogo es de ${priceText} IDR. Incluye un margen del 30 % y no incluye el IVA ni el envío.`:`El precio de catálogo es ${priceText} IDR antes del IVA y el envío. El precio base del proveedor y el margen de este registro anterior no están disponibles para su verificación. Confirme el importe final en una cotización antes de realizar el pedido.`):'No se indica un precio de catálogo. Solicite una cotización para confirmar la variante, la cantidad, la disponibilidad y los costes de entrega antes de realizar el pedido.'
  };
  const copy={
    id:`${title} tercantum dalam katalog alat dan perlengkapan laboratorium pada kelompok ${subcategory||category}. Kode katalog ${sku}, referensi pemasok ${source}, dan berkas gambar ${image} membantu pengguna mengenali item yang dimaksud. Uraian ini menjelaskan identitas katalog dan langkah pemeriksaan awal. Uraian ini bukan pengganti lembar spesifikasi resmi produsen atau pemasok. Data yang tersedia belum menetapkan seluruh dimensi, bahan, kapasitas, kelas akurasi, kompatibilitas, isi kemasan, sertifikasi, atau batas operasi produk.\n\nSebelum memilih ${title}, tentukan proses kerja dan kebutuhan metode laboratorium. Periksa spesifikasi tertulis yang relevan dengan kelompok ${subcategory||category}, termasuk ukuran dan toleransi, bahan yang bersentuhan dengan sampel, kapasitas atau rentang kerja, jenis sambungan, kompatibilitas dengan alat lain, kondisi suhu atau tekanan jika relevan, cara pembersihan, serta isi kemasan. Jangan mengasumsikan fitur yang tidak tercantum dalam dokumen teknis. Jika pemasok menawarkan beberapa varian dengan nama serupa, cocokkan kode produk, referensi ${source}, gambar, dan dokumen agar varian yang dipilih sesuai dengan kebutuhan.\n\nUntuk pengadaan, cantumkan kode katalog ${sku}, referensi pemasok ${source}, jumlah, satuan, serta tujuan penggunaan saat meminta penawaran. Periksa kembali ketersediaan, waktu pemenuhan, garansi, dokumen mutu, dan syarat pengiriman sebelum menerbitkan pesanan. ${pricing.id} Jika harga belum tersedia, gunakan tombol Minta Penawaran agar tim dapat memeriksa varian, jumlah, dan biaya aktual sebelum Anda mengambil keputusan.\n\nBerkas ${image} merupakan visual katalog untuk membantu penelusuran, bukan bukti tunggal mengenai dimensi atau spesifikasi. Cocokkan barang yang diterima dengan nama, kode, label kemasan, dan dokumen pemasok. Periksa kondisi fisik, kelengkapan, serta tanda kerusakan saat penerimaan. Simpan dan gunakan produk sesuai petunjuk produsen serta prosedur keselamatan laboratorium. Hentikan penggunaan jika identitas, bahan, atau kondisi barang tidak sesuai dengan persyaratan metode. Hubungi tim dengan menyertakan kode ${sku} agar pertanyaan dapat ditangani secara spesifik.`,
    en:`${title} is listed in the laboratory equipment catalogue under ${subcategory||category}. Catalogue code ${sku}, supplier reference ${source}, and image file ${image} help identify the intended item. This description explains the catalogue identity and initial checks. It does not replace the manufacturer's or supplier's official technical datasheet. The available record does not establish every dimension, material, capacity, accuracy class, compatibility requirement, package content, certification, or operating limit.\n\nBefore selecting ${title}, define the laboratory task and the requirements of the relevant method. Review the written specifications that apply to ${subcategory||category}, including dimensions and tolerances, contact materials, capacity or working range, connection type, compatibility with other equipment, temperature or pressure conditions where relevant, cleaning requirements, and package contents. Do not assume a feature that the technical documents do not state. If the supplier offers several variants with similar names, compare the product code, reference ${source}, image, and documentation to confirm that the selected variant meets the intended requirement.\n\nFor procurement, include catalogue code ${sku}, supplier reference ${source}, required quantity, unit, and intended application when requesting a quotation. Confirm availability, lead time, warranty, quality documents, and delivery terms before issuing a purchase order. ${pricing.en} If no price appears, use the Request a Quote button so the team can verify the variant, quantity, and current delivery costs before you decide.\n\nThe file ${image} serves as a catalogue visual for identification. It does not independently prove dimensions or technical specifications. Match the delivered item with its name, code, package label, and supplier documents. Check physical condition, completeness, and signs of damage on receipt. Store and use the product according to the manufacturer's instructions and the laboratory's safety procedures. Stop use if the identity, material, or condition does not meet the method requirements. Contact the team with code ${sku} so the request can be handled precisely.`,
    ms:`${title} disenaraikan dalam katalog peralatan makmal di bawah kumpulan ${subcategory||category}. Kod katalog ${sku}, rujukan pembekal ${source}, dan fail imej ${image} membantu mengenal pasti item yang dimaksudkan. Huraian ini menerangkan identiti katalog dan langkah pemeriksaan awal. Huraian ini bukan pengganti helaian spesifikasi teknikal rasmi daripada pengeluar atau pembekal. Rekod yang tersedia belum menetapkan semua dimensi, bahan, kapasiti, kelas ketepatan, keperluan keserasian, kandungan pek, pensijilan, atau had operasi.\n\nSebelum memilih ${title}, tentukan tugas makmal dan keperluan kaedah yang digunakan. Semak spesifikasi bertulis yang berkaitan dengan kumpulan ${subcategory||category}, termasuk dimensi dan toleransi, bahan yang bersentuhan dengan sampel, kapasiti atau julat kerja, jenis sambungan, keserasian dengan peralatan lain, keadaan suhu atau tekanan jika berkaitan, kaedah pembersihan, dan kandungan pek. Jangan menganggap ciri yang tidak dinyatakan dalam dokumen teknikal. Jika pembekal menawarkan beberapa varian dengan nama hampir sama, bandingkan kod produk, rujukan ${source}, imej, dan dokumen supaya varian yang dipilih benar-benar sesuai.\n\nUntuk perolehan, sertakan kod katalog ${sku}, rujukan pembekal ${source}, kuantiti, unit, dan tujuan penggunaan semasa meminta sebut harga. Sahkan ketersediaan, tempoh bekalan, jaminan, dokumen mutu, dan syarat penghantaran sebelum mengeluarkan pesanan pembelian. ${pricing.ms} Jika harga belum dipaparkan, gunakan butang Minta Sebut Harga supaya pasukan boleh menyemak varian, kuantiti, dan kos penghantaran semasa sebelum anda membuat keputusan.\n\nFail ${image} ialah visual katalog untuk membantu pengenalpastian. Imej itu bukan bukti tunggal bagi dimensi atau spesifikasi teknikal. Padankan barang yang diterima dengan nama, kod, label bungkusan, dan dokumen pembekal. Periksa keadaan fizikal, kelengkapan, dan tanda kerosakan semasa penerimaan. Simpan dan gunakan produk mengikut arahan pengeluar serta prosedur keselamatan makmal. Hentikan penggunaan jika identiti, bahan, atau keadaan barang tidak memenuhi keperluan kaedah. Hubungi pasukan dengan menyertakan kod ${sku} supaya pertanyaan dapat dikendalikan dengan tepat.`,
    fr:`${title} figure dans le catalogue des équipements de laboratoire, dans la catégorie ${subcategory||category}. Le code catalogue ${sku}, la référence fournisseur ${source} et le fichier image ${image} permettent d'identifier l'article concerné. Cette description présente l'identité catalogue et les premières vérifications. Elle ne remplace pas la fiche technique officielle du fabricant ou du fournisseur. La fiche d'inventaire disponible ne confirme pas toutes les dimensions, matières, capacités, classes de précision, exigences de compatibilité, contenus d'emballage, certifications ou limites de fonctionnement.\n\nAvant de choisir ${title}, définissez la tâche de laboratoire et les exigences de la méthode concernée. Vérifiez les spécifications écrites applicables à la catégorie ${subcategory||category}, notamment les dimensions et tolérances, les matériaux en contact avec l'échantillon, la capacité ou la plage de fonctionnement, le type de raccord, la compatibilité avec les autres équipements, les conditions de température ou de pression si elles s'appliquent, les exigences de nettoyage et le contenu de l'emballage. Ne supposez aucune caractéristique qui ne figure pas dans les documents techniques. Si le fournisseur propose plusieurs variantes aux noms proches, comparez le code produit, la référence ${source}, l'image et les documents afin de confirmer la bonne variante.\n\nPour l'approvisionnement, indiquez le code catalogue ${sku}, la référence fournisseur ${source}, la quantité, l'unité et l'application prévue lors de la demande de devis. Confirmez la disponibilité, le délai, la garantie, les documents qualité et les conditions de livraison avant d'émettre une commande. ${pricing.fr} Si aucun prix n'apparaît, utilisez le bouton Demander un devis afin que l'équipe vérifie la variante, la quantité et les frais de livraison actuels avant votre décision.\n\nLe fichier ${image} est un visuel de catalogue destiné à faciliter l'identification. Il ne prouve pas à lui seul les dimensions ou les spécifications techniques. Comparez l'article reçu avec son nom, son code, l'étiquette de l'emballage et les documents du fournisseur. Vérifiez l'état physique, l'intégralité du contenu et les signes de dommage à la réception. Stockez et utilisez le produit conformément aux instructions du fabricant et aux procédures de sécurité du laboratoire. Cessez l'utilisation si l'identité, le matériau ou l'état de l'article ne répond pas aux exigences de la méthode. Contactez l'équipe en indiquant le code ${sku} pour un traitement précis de votre demande.`,
    es:`${title} aparece en el catálogo de equipos de laboratorio dentro de la categoría ${subcategory||category}. El código de catálogo ${sku}, la referencia del proveedor ${source} y el archivo de imagen ${image} ayudan a identificar el artículo correspondiente. Esta descripción explica la identidad del catálogo y las comprobaciones iniciales. No sustituye la ficha técnica oficial del fabricante o del proveedor. El registro disponible no confirma todas las dimensiones, los materiales, la capacidad, la clase de precisión, los requisitos de compatibilidad, el contenido del paquete, las certificaciones ni los límites de funcionamiento.\n\nAntes de elegir ${title}, defina la tarea del laboratorio y los requisitos del método correspondiente. Revise las especificaciones escritas aplicables a la categoría ${subcategory||category}, incluidas las dimensiones y tolerancias, los materiales en contacto con la muestra, la capacidad o el rango de trabajo, el tipo de conexión, la compatibilidad con otros equipos, las condiciones de temperatura o presión cuando correspondan, los requisitos de limpieza y el contenido del paquete. No dé por supuesta ninguna característica que no aparezca en los documentos técnicos. Si el proveedor ofrece varias variantes con nombres parecidos, compare el código del producto, la referencia ${source}, la imagen y la documentación para confirmar que la variante elegida sea adecuada.\n\nPara la compra, incluya el código de catálogo ${sku}, la referencia del proveedor ${source}, la cantidad, la unidad y el uso previsto al solicitar una cotización. Confirme la disponibilidad, el plazo de entrega, la garantía, los documentos de calidad y las condiciones de envío antes de emitir una orden de compra. ${pricing.es} Si no aparece un precio, utilice el botón Solicitar cotización para que el equipo revise la variante, la cantidad y los costes de entrega actuales antes de que tome una decisión.\n\nEl archivo ${image} es una referencia visual del catálogo para facilitar la identificación. Por sí solo no demuestra las dimensiones ni las especificaciones técnicas. Compare el artículo recibido con su nombre, código, etiqueta del paquete y documentos del proveedor. Revise el estado físico, la integridad del contenido y cualquier señal de daño al recibirlo. Almacene y utilice el producto según las instrucciones del fabricante y los procedimientos de seguridad del laboratorio. Suspenda su uso si la identidad, el material o el estado del artículo no cumplen los requisitos del método. Contacte con el equipo e indique el código ${sku} para que puedan atender su consulta de forma precisa.`
  };
  return copy[lang]||copy.id;
}

const workbookTopics = {"alat-gelas-resin-wadah-logam":{"labels":["Alat Gelas, Resin, Wadah Logam","Glassware, resin products and metal containers","Radas kaca, produk resin dan bekas logam","Verrerie, articles en résine et récipients métalliques","Material de vidrio, artículos de resina y recipientes metálicos"],"count":2298},"bioteknologi":{"labels":["Bioteknologi","Biotechnology","Bioteknologi","Biotechnologie","Biotecnología"],"count":874},"perlengkapan-penelitian":{"labels":["Perlengkapan Laboratorium Penelitian","Research laboratory supplies","Kelengkapan makmal penyelidikan","Fournitures de laboratoire de recherche","Suministros para laboratorios de investigación"],"count":3207},"alat-ukur-pipet-suntikan":{"labels":["Alat Ukur, Dispenser Pipet, Suntikan","Measuring instruments, pipette dispensers and syringes","Alat pengukur, dispenser pipet dan picagari","Instruments de mesure, distributeurs pour pipettes et seringues","Instrumentos de medición, dispensadores para pipetas y jeringas"],"count":1212},"fraksinasi-separasi-ekstraksi-filtrasi":{"labels":["Fraksinasi, Separasi, Ekstraksi, Filtrasi","Fractionation, separation, extraction and filtration","Pemeringkatan, pemisahan, pengekstrakan dan penurasan","Fractionnement, séparation, extraction et filtration","Fraccionamiento, separación, extracción y filtración"],"count":1437},"meja-lemari-area-bersih":{"labels":["Meja, Lemari Area Bersih","Clean area benches and cabinets","Meja dan kabinet kawasan bersih","Paillasses et armoires pour zones propres","Mesas y armarios para zonas limpias"],"count":137},"pemanas-pendingin":{"labels":["Pemanas, Pendingin, Kotak Pendingin","Heating, cooling and insulated boxes","Pemanasan, penyejukan dan kotak penyejuk","Chauffage, refroidissement et glacières","Calefacción, refrigeración y neveras portátiles"],"count":467},"pembersihan-sterilisasi-sanitasi":{"labels":["Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan","Cleaning, sterilization, sanitation and waste disposal","Pembersihan, pensterilan, sanitasi dan pelupusan sisa","Nettoyage, stérilisation, assainissement et gestion des déchets","Limpieza, esterilización, saneamiento y gestión de residuos"],"count":168},"pemurnian-air":{"labels":["Pemurnian Air, Produk Terkait","Water purification and related supplies","Penulenan air dan bekalan berkaitan","Purification de l’eau et fournitures associées","Purificación del agua y suministros relacionados"],"count":135},"pengaduk-penghancur-pencampur":{"labels":["Pengaduk, Penghancur, Pencampur","Stirrers, grinders and mixers","Pengacau, pengisar dan pencampur","Agitateurs, broyeurs et mélangeurs","Agitadores, trituradoras y mezcladores"],"count":532},"penyimpanan-fasilitas":{"labels":["Penyimpanan, Peralatan, Fasilitas Laboratorium","Laboratory storage, equipment and facilities","Penyimpanan, peralatan dan kemudahan makmal","Rangement, équipements et installations de laboratoire","Almacenamiento, equipos e instalaciones de laboratorio"],"count":245},"peralatan-analisa-lingkungan":{"labels":["Peralatan Analisa Lingkungan","Environmental analysis equipment","Peralatan analisis alam sekitar","Équipements d’analyse environnementale","Equipos de análisis ambiental"],"count":293},"perlengkapan-lain":{"labels":["Tidak tercantum pada jalur gambar","Other laboratory supplies","Kelengkapan makmal lain","Autres fournitures de laboratoire","Otros suministros de laboratorio"],"count":854},"uji-air-tanah":{"labels":["Uji Air, Tanah","Water and soil testing","Pengujian air dan tanah","Analyses de l’eau et du sol","Análisis de agua y suelo"],"count":345},"alat-ukur-lingkungan":{"labels":["Alat Ukur Lingkungan","Environmental measuring instruments","Alat pengukuran alam sekitar","Instruments de mesure environnementale","Instrumentos de medición ambiental"],"count":1,"previousId":3517}};
const workbookTopicLanguages = ['id','en','ms','fr','es'];
function workbookTopicText(slug, lang) {
  const group = workbookTopics[slug];
  const i = workbookTopicLanguages.indexOf(lang);
  const title = slug === 'perlengkapan-lain' && i === 0 ? 'Perlengkapan laboratorium lainnya' : group.labels[i];
  const count = group.count.toLocaleString(lang);
  const single = group.count === 1;
  const summary = [
    `Telusuri ${count} produk dalam kelompok ${title}. Setiap entri memuat identitas produk, ilustrasi dan uraian penggunaannya.`,
    `Explore ${count} ${single ? 'product' : 'products'} in the ${title} category. Each entry identifies the product and includes an illustration and a description of its use.`,
    `Terokai ${count} produk dalam kategori ${title}. Setiap entri mengenal pasti produk dan menyertakan ilustrasi serta penerangan kegunaannya.`,
    `Consultez ${count} ${single ? 'produit' : 'produits'} de la catégorie « ${title} ». Chaque fiche présente le produit, son illustration et une description de son utilisation.`,
    `Consulta ${count} ${single ? 'producto' : 'productos'} en la categoría «${title}». Cada ficha identifica el producto e incluye una ilustración y una descripción de su uso.`
  ][i];
  return {title,summary};
}

function previousWorkbookRoute(previous, lang) {
  const suffix = lang === 'id' ? '' : '&lang=' + lang;
  if (typeof previous === 'number') return './laboratorium.html?produk=' + previous + suffix;
  const number = previous.match(/\d+$/)[0];
  const folder = previous.slice(0, -number.length);
  return './katalog-' + folder + (Number(number) > 500 ? '-2' : '') + '.html?produk=' + previous + suffix;
}
async function unpackWorkbook(packet, dictionary) {
  const folders = ['auroralab','cahayalab','deltalab','elanglab','fokuslab','garudalab','harmonilab','intilab','jayalab','kiranalab','lenteralab','novalab','orbitlab','pendarlab','terralab','mumlab','dinlab','nusalab','surialab','mitralab'];
  const group = (packet.first - 23923) / 1000;
  if (!Number.isSafeInteger(packet.first) || !Number.isInteger(group) || group < 0 || group >= folders.length ||
      packet.folder !== folders[group] || packet.encoding !== 'deflate-base64-v1' ||
      !Number.isSafeInteger(packet.size) || packet.size < 2 || packet.size > 300000 ||
      typeof packet.data !== 'string' || packet.data.length > 60000) throw new Error('Invalid workbook catalogue group');
  const bytes = Uint8Array.from(atob(packet.data), c => c.charCodeAt(0));
  const output = new Uint8Array(packet.size);
  let offset = 0;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  await stream.pipeTo(new WritableStream({
    write(chunk) {
      if (chunk.byteLength > output.length - offset) throw new Error('Workbook catalogue exceeds declared size');
      output.set(chunk,offset);
      offset += chunk.byteLength;
    }
  }));
  if (offset !== output.length) throw new Error('Incomplete workbook catalogue');
  const rows = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(output));
  if (!Array.isArray(rows) || rows.length !== 1000) throw new Error('Invalid workbook catalogue length');
  return rows.map((row, index) => {
    if ((Number.isSafeInteger(row) && row >= 0 && row < 23923) ||
        (typeof row === 'string' && /^(?:dauna|embun|hutan|kapas|kayu|langit|mentari)lab(?:[1-9]\d{0,2}|1000)$/.test(row))) {
      return {id:packet.first + index, previousProduct:row};
    }
    if (!Array.isArray(row) || row.length !== 8 || row.some(value => typeof value !== 'string' || value.length > 1024)) throw new Error('Invalid workbook catalogue row');
    const [title, caption, department, subgroup, brand, sku, sourceId, sourceIds] = row;
    const internalSku = packet.folder + (index + 1);
    return {id:packet.first + index, workbook:true, workbookDictionary:dictionary, title, desc:caption, workbookCaption:caption, workbookCategory:department,
      category:'Alat', subcategory:subgroup || department, brand, catalogNumber:sku || null, internalSku,
      sourceProductId:sourceId, sourceIds:sourceIds || sourceId, imageFile:internalSku + '.webp', imageFolder:packet.folder,
      imageStatus:'ready', descriptionMode:'localized_generated_v1'};
  });
}
function workbookLocale(product, lang) {
  const langIndex = {id:0, en:1, ms:2, fr:3, es:4}[lang] ?? 0;
  const data = product.workbookDictionary;
  const [type, ...details] = product.workbookCaption.split(' · ');
  const entry = data.terms[type];
  const department = data.departments[product.workbookCategory];
  const category = department[0][langIndex];
  const illustratedType = langIndex ? entry[langIndex] : type;
  const roleKey = data.roles[product.internalSku.toLowerCase()];
  const role = roleKey ? data.roleData[roleKey] : null;
  const subcategory = role ? role[langIndex + 1] : illustratedType;
  const attributes = details.map(value => data.materials[value]?.[langIndex] ?? value);
  const caption = [illustratedType, ...attributes].join(' · ');
  const rawTitle = product.title;
  const suffix = langIndex && rawTitle.match(/\s+\(([^()]*)\)\s*$/u);
  const gloss = suffix && Object.hasOwn(data.gloss, suffix[1]) ? data.gloss[suffix[1]][langIndex] : null;
  const titleText = gloss == null ? rawTitle : rawTitle.slice(0,suffix.index) + (gloss ? ' (' + gloss + ')' : '');
  const source = product.sourceProductId;
  const sku = product.internalSku.toUpperCase();
  const title = langIndex && data.distinguish[product.internalSku.toLowerCase()] ? titleText + ' (' + sku + ')' : titleText;
  const words = {title, sku, source, category, caption, role:subcategory};
  const translate = key => data.copy[key][langIndex].replace(/\{(title|sku|source|category|caption|role)\}/gu, (_, name) => words[name]);
  const summary = role ? title + '. ' + translate('sourceRole') : translate('summary');
  return {
    title, category, subcategory, caption, summary,
    keywords: [title, sku, source, subcategory, category].join(', '),
    notice: data.copy.notice[langIndex],
    get description() {
      const paragraphs = [translate('identity')];
      const profile = role ? role[0] : entry[0];
      if (role) paragraphs.push(translate('conflict'));
      const detail = !role && entry[5] ? entry[5][langIndex] + ' ' : '';
      paragraphs.push(translate(role ? 'sourceRole' : 'pictured') + ' ' + detail + data.profiles[profile][langIndex], department[1][langIndex], translate('variant'));
      return paragraphs.join('\n\n');
    }
  };
}
const workbookTopicExamples = {"alat-gelas-resin-wadah-logam":[[23924,"P110037152"],[39283,"P113001422"],[40878,"P101568317"]],"bioteknologi":[[27902,"P111026481"],[28357,"P103489612"],[41550,"P106446326"]],"perlengkapan-penelitian":[[33135,"P111045389"],[36089,"P104684038"],[43587,"P117163395"]],"alat-ukur-pipet-suntikan":[[26492,"P110968524"],[27467,"P110401074"],[41316,"P103181482"]],"fraksinasi-separasi-ekstraksi-filtrasi":[[28580,"P111053467"],[29488,"P105887012"],[42161,"P108215960"]],"meja-lemari-area-bersih":[[29731,"P108003639"],[29875,"P108108387"],[29980,"P117148475"]],"pemanas-pendingin":[[29983,"P102255753"],[30450,"P111079261"],[42215,"P117145034"]],"pembersihan-sterilisasi-sanitasi":[[30783,"P108116748"],[30934,"P106278947"],[42235,"P115879182"]],"pemurnian-air":[[31013,"P104693391"],[31157,"P110233853"],[42307,"P115855827"]],"pengaduk-penghancur-pencampur":[[31194,"P110995324"],[31654,"P111728923"],[42449,"P104805394"]],"penyimpanan-fasilitas":[[32151,"P106460168"],[32430,"P106262122"],[42461,"P115874789"]],"peralatan-analisa-lingkungan":[[32687,"P117752658"],[32934,"P108117668"],[42505,"P102231449"]],"perlengkapan-lain":[[37514,"P117118252"],[37941,"P117175132"],[43822,"P113127252"]],"uji-air-tanah":[[38136,"P111002320"],[38563,"P111780561"],[43922,"P106649428"]],"alat-ukur-lingkungan":[[3517,"P106085329"]]};
function workbookTopicPreview(slug, lang, href) {
  const {title,summary} = workbookTopicText(slug,lang);
  const suffix = lang === 'id' ? '' : '&amp;lang=' + lang;
  const examples = workbookTopicExamples[slug].map(([id,ref]) =>
    '<li><a href="./laboratorium.html?produk=' + id + suffix + '">' + escapeMarkup(ref) + '</a></li>').join('');
  return '<noscript><section lang="' + lang + '" itemscope itemtype="https://schema.org/CollectionPage"><h1 itemprop="name">' + escapeMarkup(title) +
    '</h1><p itemprop="description">' + escapeMarkup(summary) + '</p><link itemprop="url" href="' + href + '"><ul>' + examples + '</ul></section></noscript>';
}
async function readWorkbookRecord(payload, code, lang) {
  const id = Number(code);
  const first = 23923 + Math.floor((id - 23923) / 1000) * 1000;
  const packet = payload.find(row => row.first === first);
  if (!packet) return;
  const dictionary = payload.find(row => row.workbookDictionary)?.workbookDictionary;
  const product = (await unpackWorkbook(packet,dictionary))[id - first];
  if (!product || product.id !== id) return;
  if (Object.hasOwn(product,'previousProduct')) return product;
  const local = workbookLocale(product,lang);
  const imageHost = product.imageFolder === 'cahayalab' ? 'https://gtkeamanan-sketch.github.io/' : 'https://gtdashboard737.github.io/';
  const image = new URL(product.imageFolder + '/' + product.imageFile,imageHost).href;
  const i = languages.indexOf(lang);
  const categoryLabel = ['Kategori','Category','Kategori','Catégorie','Categoría'][i];
  const brandLabel = ['Merek','Brand','Jenama','Marque','Marca'][i];
  const referenceLabel = ['Referensi produk','Product reference','Rujukan produk','Référence produit','Referencia del producto'][i];
  const facts = [[categoryLabel,local.subcategory || local.category,'category'],[referenceLabel,product.sourceProductId,'mpn']];
  if (product.brand) facts.push([brandLabel,product.brand,'brand']);
  const topic = Object.keys(workbookTopics).find(slug => workbookTopics[slug].labels[0] === product.workbookCategory);
  const title = local.title;
  const summary = descriptionSnippet(local.summary);
  const entry = {title:title + ' | ' + product.internalSku + ' | PT DINCORP INOVASI ASIA',summary,
    description:local.description.split(/\n\s*\n/),facts,keywords:local.keywords,alt:title};
  return {title,summary,code:product.internalSku,image,localized:true,keywords:local.keywords,productEntry:entry,alternateName:product.title,workbookNotice:local.notice,workbookGroup:topic};
}

async function readRecord(env, origin, name, code, lang = 'id') {
  const key = name + '\u0000' + code + '\u0000' + lang;
  if (resourceCache.has(key)) return resourceCache.get(key);
  const payload = await verifiedResource(env, origin, name);
  let result;
  if (name === 'indeks-pengetahuan.json') {
    const prefix = '{"id":' + JSON.stringify(code) + ',';
    const select = fragment => fragment.startsWith(prefix);
    const add = entry => {
      if (entry.id !== code) return false;
      result = entry.canonicalId && entry.canonicalId !== entry.id ? {alias:entry.canonicalId}
        : {title:entry.title, summary:entry.summary, date:entry.publishedAt || entry.date, takeaways:Array.isArray(entry.takeaways) ? entry.takeaways.slice(0,3) : []};
      return true;
    };
    await visitArchive(payload, 'articles', add, select);
    if (!result) await visitArchive(payload._newsCollection, 'articles', add, select);
  } else if (name === 'katalog-parfum-lokal.json') {
    const token = ',"code":' + JSON.stringify(code) + ',';
    await visitArchive(payload, 'perfume', item => {
      if (String(item.code) !== code) return false;
      const kind = {'Niche':'niche', 'Designer':'designer', 'Timur Tengah':'timur-tengah'}[item.category] || 'lokal';
      result = {title:item.title, summary:item.desc, code:item.code, brand:item.brand, perfume:perfumeExcerpt(item), page:'parfum-' + kind};
      return true;
    }, fragment => fragment.includes(token));
  } else if (name === 'katalog-laboratorium-generated-01.json' && Number(code) >= 23923 && Number(code) <= 43922 && Array.isArray(payload)) {
    result = await readWorkbookRecord(payload,code,lang);
  } else {
    const item = Array.isArray(payload) ? payload.find(row => String(row.id) === code) : Object.hasOwn(payload, code) && payload[code];
    if (item) {
      const displayTitle = name.startsWith('katalog-laboratorium') ? await laboratoryTitle(env,origin,item,lang) : item.title;
      const generatedLab = item.descriptionMode === 'localized_generated_v1' || (name.startsWith('katalog-laboratorium-') && !name.startsWith('katalog-laboratorium-tambahan'));
      if (generatedLab) {
        const locale = item.locales && (item.locales[lang] || item.locales.id) || {};
        result = {title:displayTitle, summary:generatedLabPreview(item, lang, locale, displayTitle), code:item.internalSku || item.sku, brand:item.brand, keywords:locale.keywords || '', category:locale.category || item.category, localized:true};
        if (name.startsWith('katalog-laboratorium-tambahan')) result.lab = labExcerpt(item);
      } else {
        result = {title:item.title, displayTitle, summary:item.desc || item.description, code:item.internalSku || item.sku, brand:item.brand};
        if (name.startsWith('katalog-laboratorium-tambahan')) result.lab = labExcerpt(item);
      }
    }
  }
  if (result) {
    if (resourceCache.size >= 512) resourceCache.delete(resourceCache.keys().next().value);
    resourceCache.set(key, result);
  }
  return result;
}
function perfumeExcerpt(item) {
  if (item.desc === item.title + '. Konfirmasi stok, kondisi kemasan, dan harga akhir sebelum memesan.') return {format:1};
  const parts = item.desc.split(' · ');
  if (parts[0] !== item.title || (parts.length !== 4 && parts.length !== 5) || parts[1] !== 'Ukuran: ' + item.size ||
      parts[2] !== 'Konsentrasi: ' + item.concentration || !/^Kemasan: (Produk|Tester)$/.test(parts[3]) ||
      (parts[4] && !parts[4].startsWith('Kondisi: '))) return;
  return {format:2, size:item.size, concentration:item.concentration, packaging:parts[3].slice(9), condition:parts[4]?.slice(9)};
}
function localizedPerfumeExcerpt(record, localize, title, lang) {
  if (!record.perfume || lang === 'id') return '';
  const {format,size,concentration,packaging,condition} = record.perfume, index = languages.indexOf(lang)-1;
  if (format === 1) return title + ['. Confirm stock, packaging condition and the final price before ordering.','. Sahkan stok, keadaan pembungkusan dan harga akhir sebelum membuat pesanan.','. Confirmez la disponibilité, l’état de l’emballage et le prix final avant de commander.','. Confirme las existencias, el estado del embalaje y el precio final antes de realizar el pedido.'][index];
  const labels = {Ukuran:['Size','Saiz','Contenance','Tamaño'],Konsentrasi:['Concentration','Kepekatan','Concentration','Concentración'],Kemasan:['Packaging','Pembungkusan','Présentation','Presentación'],Kondisi:['Condition','Keadaan','État','Estado'],'Karakter aroma':['Scent profile','Profil aroma','Profil olfactif','Perfil aromático']};
  const pack = localize(packaging), state = condition && localize(condition);
  if (!pack || (condition && !state)) return '';
  const fields = [['Ukuran',size],['Konsentrasi',concentration],['Kemasan',pack]];
  if (state) fields.push(['Kondisi',state]);
  return [title, ...fields.map(([key,val]) => labels[key][index] + (lang === 'fr' ? ' : ' : ': ') + val)].join(' · ');
}
// The optional bits accompanying each published resource fingerprint identify
// which pre-existing dictionary contains a given numeric catalog code. The
// fetched dictionary must still pass its digest and match the exact source.
function perfumeDictionary(code) {
  if (!/^\d{3,4}$/.test(code)) return;
  const number = Number(code);
  for (const group of ['lokal','designer','niche','timur-tengah']) {
    const name = 'teks-parfum-' + group + '.json';
    const hints = resourceIntegrity[name]?.[2];
    if (hints && number < 8 * Math.floor(hints.length * 3 / 4) &&
        (atob(hints).charCodeAt(number >> 3) & (1 << (number & 7)))) return name;
  }
}
// Match only the two published laboratory copy formats; manufacturer names,
// references and SKUs remain the exact verified catalog values.
function labExcerpt(item) {
  const name = asText(item.title), group = asText(item.subcategory), reference = asText(item.sourceProductId);
  const sku = asText(item.internalSku), file = asText(item.imageFile), summary = asText(item.desc);
  const first = name + ' tercatat pada katalog alat dan bahan laboratorium dalam kelompok ' + group + '. Referensi sumber: ' + reference +
    '. Dimensi, bahan, kapasitas, kompatibilitas, dan varian akhir mengikuti lembar spesifikasi pemasok. Status stok: ';
  if (name && group && /^P[0-9]+$/.test(reference) && summary.startsWith(first)) return {group, format:1};
  const second = /^(.+) tercantum pada daftar pemetaan produk laboratorium dengan kode internal (LB\d+) dan referensi pemasok (P\d+)\. Kelompok produk: (.+?)\. Berkas ilustrasi: (lab\d+\.webp)\. (Nama dan kategori [\s\S]+)$/.exec(summary);
  if (second && second[1] === name && second[2] === sku && second[3] === reference && second[4].toLowerCase() === group.toLowerCase() && second[5] === file) {
    return {group, reference, sku, file, format:2, tail:second[6]};
  }
}
function localizedLabExcerpt(record, localize, title, lang) {
  if (lang === 'id' || !record.lab) return '';
  const details = record.lab, group = localize(details.group);
  if (!group) return '';
  const name = title, sku = details.sku, reference = details.reference, file = details.file;
  const index = languages.indexOf(lang) - 1;
  if (details.format === 1) return [
  `${name} is listed in the laboratory equipment and supplies catalogue under ${group}. Dimensions, materials, capacity, compatibility and the final variant follow the supplier’s specification sheet. `,
  `${name} disenaraikan dalam katalog peralatan dan bekalan makmal dalam kumpulan ${group}. Dimensi, bahan, kapasiti, keserasian dan varian akhir mengikut helaian spesifikasi pembekal. `,
  `${name} figure au catalogue du matériel et des fournitures de laboratoire dans le groupe ${group}. Les dimensions, matériaux, capacités, compatibilités et la variante finale suivent la fiche technique du fournisseur. `,
  `${name} figura en el catálogo de equipos y suministros de laboratorio dentro del grupo ${group}. Las dimensiones, materiales, capacidad, compatibilidad y variante final se ajustan a la ficha técnica del proveedor. `
 ][index].trim();
  return [
  `${name} appears in the laboratory product mapping list under internal code ${sku} and supplier reference ${reference}. Product group: ${group}. Illustration file: ${file}. `,
  `${name} disenaraikan dalam pemetaan produk makmal dengan kod dalaman ${sku} dan rujukan pembekal ${reference}. Kumpulan produk: ${group}. Fail ilustrasi: ${file}. `,
  `${name} figure dans la liste de correspondance des produits de laboratoire sous le code interne ${sku} et la référence fournisseur ${reference}. Groupe de produits : ${group}. Fichier d’illustration : ${file}. `,
  `${name} figura en la lista de correspondencias de productos de laboratorio con el código interno ${sku} y la referencia del proveedor ${reference}. Grupo de productos: ${group}. Archivo de ilustración: ${file}. `
 ][index] + localize(details.tail);
}
// Published dictionaries are large. Hold only the requested translations
// plus a small bounded cache of successful lookups.
const translationCache = new Map();
async function lookupTranslations(env, origin, name, keys) {
  const found = new Map();
  const prefix = name + '\u0000';
  for (const key of keys) {
    if (translationCache.has(prefix + key)) {
      const row = translationCache.get(prefix + key);
      if (row.length) found.set(key, row);
      keys.delete(key);
    }
  }
  if (keys.size) {
    const archive = await verifiedResource(env, origin, name);
    const wanted = new Set([...keys].map(key => JSON.stringify(key)));
    const select = entry => wanted.has(entry.slice(0, entry.indexOf('":[') + 1));
    await visitArchive(archive, 'dictionary', (key, values) => {
      if (keys.has(key) && Array.isArray(values) && values.length === 4) {
        found.set(key, values);
        wanted.delete(JSON.stringify(key));
      }
      return !wanted.size;
    }, select);
    for (const key of keys) {
      if (key.length > 750) continue;
      if (translationCache.size >= 350) translationCache.delete(translationCache.keys().next().value);
      translationCache.set(prefix + key, found.get(key) || []);
    }
  }
  return found;
}
async function detailTranslations(env, origin, page, record) {
  const summary = asText(record.summary), paragraph = summary.split(/\n\s*\n|Status stok:/i)[0].trim();
  const sourceKeys = [asText(record.title), summary, paragraph, ...(record.takeaways || []), record.lab?.group, record.lab?.tail, record.perfume?.packaging, record.perfume?.condition].filter(Boolean);
  const dictionary = page.startsWith('parfum-') && perfumeDictionary(record.code) || dictionaryName(page);
  const found = await lookupTranslations(env, origin, dictionary, new Set(sourceKeys));
  // Match the public page's reviewed override precedence. Missing first-
  // paragraph and takeaway rows may live in its shared dictionary.
  const supplemental = 'bahasa-pelengkap.json';
  const archive = await verifiedResource(env, origin, supplemental);
  const reviewed = Array.isArray(archive.reviewed) && archive.reviewed.length <= 32 ? archive.reviewed : [];
  const keys = new Set(sourceKeys.filter(key => !found.has(key) || reviewed.includes(key)));
  if (keys.size) {
    for (const [key, values] of await lookupTranslations(env, origin, supplemental, keys)) found.set(key, values);
  }
  return found;
}
const labs = [[650,''], [1050,'-tambahan-01'], [1250,'-tambahan-02'], [1450,'-tambahan-02b'], [1650,'-tambahan-03'], [1900,'-tambahan-04'], [2150,'-tambahan-05'], [2650,'-hutanlab-01'], [3136,'-hutanlab-02'], [3344,'-ombaklab'], [3844,'-mentarilab-01'], [4335,'-mentarilab-02'], [4835,'-langitlab-01'], [5329,'-langitlab-02'], [5829,'-kayulab-01'], [6322,'-kayulab-02'], [6822,'-kapaslab-01'], [7311,'-kapaslab-02'], [7326,'-generated-01'], [7726,'-generated-02'], [8126,'-generated-03'], [8526,'-generated-04'], [8926,'-generated-05'], [9326,'-generated-06'], [9726,'-generated-07'], [10126,'-generated-08'], [10526,'-generated-09'], [10926,'-generated-10'], [11326,'-generated-11'], [11726,'-generated-12'], [12126,'-generated-13'], [12526,'-generated-14'], [12926,'-generated-15'], [13326,'-generated-16'], [13726,'-generated-17'], [14126,'-generated-18'], [14526,'-generated-19'], [14926,'-generated-20'], [15326,'-generated-21'], [15726,'-generated-22'], [16126,'-generated-23'], [16526,'-generated-24'], [16926,'-generated-25'], [17326,'-generated-26'], [17726,'-generated-27'], [18126,'-generated-28'], [18526,'-generated-29'], [18926,'-generated-30'], [19326,'-generated-31'], [19726,'-generated-32'], [20126,'-generated-33'], [20526,'-generated-34'], [20926,'-generated-35'], [21326,'-generated-36'], [21726,'-generated-37'], [22126,'-generated-38'], [22526,'-generated-39'], [22926,'-generated-40'], [23326,'-generated-41'], [23726,'-generated-42'], [23922,'-generated-43']];
const dictionaryName = page => page === 'berita-detail' ? 'teks-berita-detail.json'
  : page === 'produk' ? 'bahasa-detail-produk.json' : page === 'laboratorium' ? 'teks-laboratorium.json' : 'bahasa-katalog-parfum.json';
function identify(url, page) {
  const key = page === 'berita-detail' ? 'id' : page === 'produk' ? 'sku' : 'produk';
  if (!url.searchParams.has(key)) {
    const topics = url.searchParams.getAll('topik');
    const locales = url.searchParams.getAll('lang');
    if (page === 'laboratorium' && topics.length === 1 && Object.hasOwn(workbookTopics,topics[0]) &&
        locales.length <= 1 && (!locales.length || languages.includes(locales[0]))) {
      return {key:'topik',code:topics[0],lang:locales[0] || 'id',topic:true};
    }
    return;
  }
  const query = url.searchParams.getAll(key);
  const locales = url.searchParams.getAll('lang');
  if (query.length !== 1 || locales.length > 1 || (locales.length && !languages.includes(locales[0]))) return;
  const code = page === 'produk' ? query[0].trim().toUpperCase() : query[0];
  let name;
  if (page === 'berita-detail' && /^[A-Za-z0-9-]{1,190}$/.test(code)) name = 'indeks-pengetahuan.json';
  if (page === 'produk' && /^(?:PF|LB)\d{3}$/.test(code)) name = code.startsWith('LB') ? 'katalog-detail-produk.json' : 'katalog-detail-produk-02.json';
  if (page.startsWith('parfum-') && /^[A-Za-z0-9-]{1,7}$/.test(code)) name = 'katalog-parfum-lokal.json';
  if (page.startsWith('parfum-') && /^PARFUM(?:[1-9]\d{0,2}|1000)$/.test(code)) name = 'katalog-parfum-data.json';
  if (page === 'laboratorium' && /^[1-9]\d{0,4}$/.test(code)) {
    const chunk = labs.find(([max]) => Number(code) <= max);
    if (chunk) name = 'katalog-laboratorium' + chunk[1] + '.json';
    else if (Number(code) <= 43922) name = 'katalog-laboratorium-generated-01.json';
  }
  if (name) return {key, code, name, lang:locales[0] || 'id'};
}
function asText(value) { return typeof value === 'string' ? value.trim() : ''; }
function escapeMarkup(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function descriptionSnippet(value) {
  const text = asText(value).replace(/\s+/g, ' ');
  return text.length <= 220 ? text : text.slice(0, 219).replace(/\s+\S*$/, '') + '…';
}
function renderPreview(source, url, page, detail, record, translations) {
  const {key, code, lang} = detail;
  const localize = text => record.localized || lang === 'id' ? text : asText(translations.get(text)?.[languages.indexOf(lang)-1]);
  const rawTitle = asText(record.title);
  const localizedTitle = localize(rawTitle);
  const title = localizedTitle || record.displayTitle || rawTitle;
  const rawSummary = asText(record.summary);
  const paragraph = record.localized ? rawSummary.trim() : rawSummary.split(/\n\s*\n|Status stok:/i)[0].trim();
  const readableSource = localize(paragraph) || localize(rawSummary) || localizedLabExcerpt(record, localize, title, lang) || localizedPerfumeExcerpt(record, localize, title, lang);
  const readable = (record.localized ? readableSource : readableSource.split(/\n\s*\n/)[0]).trim();
  const summary = descriptionSnippet(readable);
  const points = (record.takeaways || []).filter(value => typeof value === 'string').map(localize).filter(Boolean);
  const notes = points.length ? '<ul>' + points.map(point => '<li>' + escapeMarkup(point) + '</li>').join('') + '</ul>' : '';
  const qualified = record.productEntry?.title || title + ' | PT DINCORP INOVASI ASIA';
  const canonical = new URL('/' + (record.page || page) + '.html', url.origin);
  canonical.searchParams.set(key, code);
  const languageURL = language => {
    const address = new URL(canonical);
    if (language !== 'id' && language !== 'x-default') address.searchParams.set('lang', language);
    return address.href;
  };
  const href = escapeMarkup(languageURL(lang));
  const links = '<link id="canonical" rel="canonical" href="' + href + '">' + [...languages, 'x-default'].map(language =>
    '<link rel="alternate" hreflang="' + language + '" href="' + escapeMarkup(languageURL(language)) + '">').join('');
  const article = page === 'berita-detail';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(record.date || '') ? record.date : '';
  const facts = article ? date : asText(record.code);
  const description = record.productEntry?.summary || summary || [title, facts].filter(Boolean).join(' · ');
  const contactLabel = ['Hubungi tim di Sidoarjo', 'Contact the team in Sidoarjo', 'Hubungi pasukan di Sidoarjo', 'Contacter notre équipe à Sidoarjo', 'Contactar con el equipo en Sidoarjo'][languages.indexOf(lang)];
  const contact = '<p><a href="./kontak.html' + (lang === 'id' ? '' : '?lang=' + lang) + '">' + contactLabel + '</a></p>';
  const entry = record.productEntry;
  const fullDescription = entry ? '<div itemprop="description">' + entry.description.map(text => '<p>' + escapeMarkup(text) + '</p>').join('') + '</div>' : '';
  const productFacts = entry ? '<dl>' + entry.facts.map(([label,value,property]) => '<dt>' + escapeMarkup(label) + '</dt><dd' + (['brand','category','size'].includes(property) ? ' itemprop="' + property + '"' : '') + '>' + escapeMarkup(value) + '</dd>').join('') + '</dl><link itemprop="url" href="' + href + '"><meta itemprop="keywords" content="' + escapeMarkup(entry.keywords) + '">' : '';
  const productImage = entry && record.image ? '<img itemprop="image" src="' + escapeMarkup(record.image) + '" alt="' + escapeMarkup(entry.alt) + '" width="640" height="360" loading="lazy">' : '';
  const alternateName = record.alternateName && record.alternateName !== title ? '<meta itemprop="alternateName" content="' + escapeMarkup(record.alternateName) + '">' : '';
  const workbookNote = record.workbookNotice ? '<aside role="note">' + escapeMarkup(record.workbookNotice) + '</aside>' : '';
  const groupLink = record.workbookGroup ? '<p><a href="./laboratorium.html?topik=' + record.workbookGroup + (lang === 'id' ? '' : '&amp;lang=' + lang) + '#katalog">' + escapeMarkup(workbookTopicText(record.workbookGroup,lang).title) + '</a></p>' : '';
  const preview = record.workbookTopic ? workbookTopicPreview(record.workbookTopic,lang,href) : '<noscript><article lang="' + lang + '" itemscope itemtype="https://schema.org/' + (article ? 'Article' : 'Product') + '"' + (entry ? ' itemid="' + href + '#product"' : '') + '><h1' + (!localizedTitle && article ? ' lang="id"' : '') + ' itemprop="' +
    (article ? 'headline' : 'name') + '">' + escapeMarkup(title) + '</h1>' + productImage + (entry ? alternateName + fullDescription + workbookNote + productFacts + groupLink : (readable ? '<p itemprop="description">' + escapeMarkup(readable) + '</p>' : '')) + notes +
    (date ? '<time itemprop="datePublished" datetime="' + date + '">' + date + '</time>' : '') +
    (!entry && record.brand ? '<p itemprop="brand">' + escapeMarkup(record.brand) + '</p>' : '') +
    (!article && facts ? '<p>SKU <span itemprop="sku">' + escapeMarkup(facts) + '</span></p>' : '') + contact + '</article></noscript>';
  // Skip raw script/style blocks and comments intact. Only existing metadata
  // and a no-script body preview vary. CSP-protected bytes are never decoded.
  const headEnd = source.indexOf('</head>');
  if (headEnd < 0) throw new Error('Missing HTML head');
  const head = source.slice(0, headEnd).replace(/<!--[\s\S]*?-->|<(script|style|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<title>[^<]*<\/title>|<meta\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, tag => {
    if (/^<title>/i.test(tag)) return '<title data-catalog-title="' + tag.slice(7,-8).replace(/"/g,'&quot;') + '">' + escapeMarkup(qualified) + '</title>';
    if (!/^<meta\s/i.test(tag)) return tag;
    const named = tag.match(/\s(?:name|property)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const kind = named && (named[1] || named[2] || named[3]);
    let value;
    if (kind === 'description' || kind === 'og:description' || kind === 'twitter:description') value = description;
    else if (kind === 'keywords' && !article && record.keywords) value = record.keywords;
    else if (kind === 'og:title' || kind === 'twitter:title') value = qualified;
    else if (kind === 'og:url') value = languageURL(lang);
    else if (kind === 'og:locale') value = {id:'id_ID', en:'en_US', ms:'ms_MY', fr:'fr_FR', es:'es_ES'}[lang];
    else if (kind === 'og:type' && article) value = 'article';
    else if (entry && record.image && (kind === 'og:image' || kind === 'twitter:image')) value = record.image;
    else if (entry && (kind === 'og:image:alt' || kind === 'twitter:image:alt')) value = entry.alt;
    else if (entry && kind === 'twitter:card') value = 'summary_large_image';
    else if (entry && kind === 'og:type') value = 'product';
    else return tag;
    return tag.replace(/\scontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i, (_, dq, sq, unquoted) =>
      (kind === 'description' ? ' data-catalog-description="' + (dq ?? sq ?? unquoted).replace(/"/g,'&quot;') + '"' : entry && ['keywords','og:image','og:image:alt','twitter:image','twitter:image:alt','og:type'].includes(kind) ? ' data-catalog-content="' + (dq ?? sq ?? unquoted).replace(/"/g,'&quot;') + '"' : '') + ' content="' + escapeMarkup(value) + '"');
  });
  return head.replace(/<html\b([^>]*?)\blang=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '<html$1lang="' + lang + '"') + links + source.slice(headEnd).replace(/<body(?:\s[^>]*)?>/i, body => body + preview);
}

function streamPreview(body, url, page, detail, record, translations, preview) {
  let pending = [], size = 0, tail = '', complete = false;
  const scan = new TextDecoder('latin1');
  const bodyLimit = preview ? 16384 : 512;
  const bodyPattern = new RegExp('</head>\\s*<body(?:\\s[^>]{0,' + bodyLimit + '})?>', 'i');
  const release = controller => { for (const bytes of pending) controller.enqueue(bytes); pending = []; };
  return body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      if (complete) { controller.enqueue(chunk); return; }
      // The deployed templates have a literal </head> immediately preceding
      // the opening body. Scan overlap in bytes, even across chunk boundaries.
      const probe = tail + scan.decode(chunk);
      const match = bodyPattern.exec(probe);
      if (!match) {
        size += chunk.byteLength;
        pending.push(chunk);
        tail = probe.slice(-bodyLimit - 38);
        if (size > (preview ? 64000 : 1400000)) { release(controller); complete = true; }
        return;
      }
      const end = match.index + match[0].length - tail.length;
      pending.push(chunk.subarray(0, end));
      const prefix = new Uint8Array(size + end);
      let offset = 0;
      for (const bytes of pending) { prefix.set(bytes, offset); offset += bytes.byteLength; }
      pending = [];
      try {
        const source = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(prefix);
        controller.enqueue(new TextEncoder().encode(preview ? preview(source) : renderPreview(source, url, page, detail, record, translations)));
      } catch { controller.enqueue(prefix); }
      if (end < chunk.byteLength) controller.enqueue(chunk.subarray(end));
      complete = true;
    },
    flush(controller) { if (!complete) release(controller); }
  }));
}
async function detailResponse(request, env, url, page, detail) {
  if (page.startsWith('parfum-') && detail.code === 'PARFUM941') {
    return Response.redirect(catalogueAddress(url,'parfum-timur-tengah',detail.lang,'124'),301);
  }
  const headers = new Headers(request.headers);
  for (const key of ['Range','If-Range','If-None-Match','If-Modified-Since']) headers.delete(key);
  const assetRequest = new Request(request.url, {method:'GET', headers, redirect:'manual'});
  let asset = await env.ASSETS.fetch(assetRequest);
  {
    // Pages may redirect .html to its extensionless asset. Consume only that
    // exact same-origin asset, without initiating an external request.
    const location = asset.headers.get('Location');
    if ([301,302,307,308].includes(asset.status) && location && url.pathname.endsWith('.html')) {
      const destination = new URL(location, url);
      if (destination.origin === url.origin && destination.pathname === url.pathname.slice(0,-5)) {
        asset = await env.ASSETS.fetch(new Request(destination, {method:'GET', headers, redirect:'manual'}));
      }
    }
  }
  if (asset.status !== 200 || !/text\/html/i.test(asset.headers.get('Content-Type') || '')) {
    return request.method === 'HEAD' ? new Response(null, asset) : asset;
  }
  try {
    let record;
    if (detail.topic) {
      const copy = workbookTopicText(detail.code,detail.lang);
      record = {title:copy.title,summary:copy.summary,keywords:copy.title,localized:true,workbookTopic:detail.code};
    } else if (detail.name === 'katalog-parfum-data.json') {
      const product = await catalogueRecord(env, url, catalogueRoutes['katalog-parfum'], detail.code.toLowerCase(), detail.lang) || await catalogueRecord(env, url, catalogueRoutes['katalog-parfum-2'], detail.code.toLowerCase(), detail.lang);
      if (product) {
        const entry = product.entry;
        const category = entry.facts?.find(fact => fact[2] === 'category')?.[1];
        const categoryPages = {"Parfum lokal Indonesia":"lokal","Indonesian perfume":"lokal","Minyak wangi tempatan Indonesia":"lokal","Parfum indonésien":"lokal","Perfume indonesio":"lokal","Parfum Timur Tengah":"timur-tengah","Middle Eastern fragrance":"timur-tengah","Minyak wangi Timur Tengah":"timur-tengah","Parfum du Moyen-Orient":"timur-tengah","Perfume de Oriente Medio":"timur-tengah","Parfum designer":"designer","Designer fragrance":"designer","Minyak wangi pereka":"designer","Parfum de créateur":"designer","Perfume de diseñador":"designer","Parfum niche":"niche","Niche fragrance":"niche","Minyak wangi khusus":"niche","Parfum de niche":"niche","Perfume de nicho":"niche","Parfum":"lokal","Fragrance":"lokal","Minyak wangi":"lokal","Perfume":"lokal","Wangian":"lokal","Wangian niche":"niche","Wangian Timur Tengah":"timur-tengah"};
        const kind = Object.hasOwn(categoryPages, category) ? categoryPages[category] : 'lokal';
        record = {title:entry.name, summary:entry.summary, code:detail.code, brand:entry.facts?.find(fact => fact[2] === 'brand')?.[1], keywords:entry.keywords, page:'parfum-' + kind, localized:true, productEntry:entry, image:product.image};
      }
    } else record = await readRecord(env, url.origin, detail.name, detail.code, detail.lang);
    if (record?.alias) {
      detail = {...detail, code:record.alias};
      record = await readRecord(env, url.origin, detail.name, detail.code, detail.lang);
    }
    if (record && Object.hasOwn(record, 'previousProduct')) {
      if (!record.previousProduct) return new Response(null,{status:410,headers:{'X-Robots-Tag':'noindex'}});
      return Response.redirect(new URL(previousWorkbookRoute(record.previousProduct, detail.lang),url).href,301);
    }
    if (!record?.title) return request.method === 'HEAD' ? new Response(null, asset) : asset;
    const translations = record.localized || detail.lang === 'id' ? null : await detailTranslations(env, url.origin, page, record);
    const body = request.method === 'HEAD' ? null : streamPreview(asset.body, url, page, detail, record, translations);
    const output = new Headers(asset.headers);
    for (const key of ['Content-Length','Content-Encoding','ETag','Last-Modified','Content-Range','Accept-Ranges','Content-MD5','Digest','Content-Digest','Repr-Digest']) output.delete(key);
    return new Response(body, {status:asset.status, headers:output});
  } catch {
    // A missing, incomplete, or changed asset may not supply SEO content.
    // The original page still runs its own exact-size and integrity checks.
    return request.method === 'HEAD' ? new Response(null, asset) : asset;
  }
}

/* CATALOGUE_SEO_BEGIN */
const catalogueRoutes = {"katalog-arunalab-2":["arunalab","katalog-arunalab-2-data.json",501,1000,7658673,"https://gtdashboard737.github.io/arunalab/",null,null],"katalog-arunalab":["arunalab","katalog-arunalab-data.json",1,500,7150593,"https://gtdashboard737.github.io/arunalab/",null,null],"katalog-awanlab-2":["awanlab","katalog-awanlab-2-data.json",501,1000,7006377,"https://gtdashboard737.github.io/awanlab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,898,899,901,902,903,904,905,906,907,908,910,911,912,913,914,915,916,917,918,919,920,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-awanlab":["awanlab","katalog-awanlab-data.json",1,500,7016101,"https://gtdashboard737.github.io/awanlab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-batulab-2":["batulab","katalog-batulab-2-data.json",501,1000,7039104,"https://gtdashboard737.github.io/batulab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-batulab":["batulab","katalog-batulab-data.json",1,500,7001108,"https://gtdashboard737.github.io/batulab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,25,26,27,28,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-bayulab-2":["bayulab","katalog-bayulab-2-data.json",501,1000,7872260,"https://gtdashboard737.github.io/bayulab/",null,null],"katalog-bayulab":["bayulab","katalog-bayulab-data.json",1,500,7665611,"https://gtdashboard737.github.io/bayulab/",null,null],"katalog-bumilab-2":["bumilab","katalog-bumilab-2-data.json",501,1000,6993234,"https://gtdashboard737.github.io/bumilab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-bumilab":["bumilab","katalog-bumilab-data.json",1,500,6999371,"https://gtdashboard737.github.io/bumilab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,484,485,486,487,488,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-cahayalab-2":["cahayalab","katalog-cahayalab-2-data.json",502,1000,7051896,"https://gtdashboard737.github.io/cahayalab/",[502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,871,872,873,874,875,876,877,878,879,880,881,882,883,884,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-cahayalab":["cahayalab","katalog-cahayalab-data.json",1,500,7046622,"https://gtdashboard737.github.io/cahayalab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,476,477,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-daunalab-2":["daunalab","katalog-daunalab-2-data.json",501,1000,7017591,"https://gtdashboard737.github.io/daunalab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,791,792,793,794,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-daunalab":["daunalab","katalog-daunalab-data.json",1,500,7029196,"https://gtdashboard737.github.io/daunalab/",[1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-embunlab-2":["embunlab","katalog-embunlab-2-data.json",501,999,7005441,"https://gtdashboard737.github.io/embunlab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999],null],"katalog-embunlab":["embunlab","katalog-embunlab-data.json",1,500,7005569,"https://gtdashboard737.github.io/embunlab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-hutanlab-2":["hutanlab","katalog-hutanlab-2-data.json",501,999,7066851,"https://gtdashboard737.github.io/hutanlab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999],null],"katalog-hutanlab":["hutanlab","katalog-hutanlab-data.json",1,500,7007784,"https://gtdashboard737.github.io/hutanlab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-jam-2":["jam","katalog-jam-data.json",501,1000,11718380,"https://gtlivechat-cpu.github.io/imgpt6/",null,null],"katalog-jam":["jam","katalog-jam-data.json",1,500,11718380,"https://gtlivechat-cpu.github.io/imgpt6/",null,null],"katalog-jamlab-2":["jamlab","katalog-jamlab-data.json",501,1000,10440341,"https://gtlivechat-cpu.github.io/imgpt8/",null,null],"katalog-jamlab":["jamlab","katalog-jamlab-data.json",1,500,10440341,"https://gtlivechat-cpu.github.io/imgpt8/",null,null],"katalog-jendelalab-2":["jendelalab","katalog-jendelalab-2-data.json",502,1000,7056775,"https://gtdashboard737.github.io/jendelalab/",[502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-jendelalab":["jendelalab","katalog-jendelalab-data.json",1,500,7050276,"https://gtdashboard737.github.io/jendelalab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-kapaslab-2":["kapaslab","katalog-kapaslab-2-data.json",501,1000,7037493,"https://gtdashboard737.github.io/kapaslab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-kapaslab":["kapaslab","katalog-kapaslab-data.json",1,500,7020895,"https://gtdashboard737.github.io/kapaslab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-kayulab-2":["kayulab","katalog-kayulab-2-data.json",501,1000,7032934,"https://gtdashboard737.github.io/kayulab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-kayulab":["kayulab","katalog-kayulab-data.json",1,500,7029303,"https://gtdashboard737.github.io/kayulab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-kursilab-2":["kursilab","katalog-kursilab-data.json",501,1000,10467622,"https://hshshdjshsj.github.io/kursilab/",null,null],"katalog-kursilab":["kursilab","katalog-kursilab-data.json",1,500,10467622,"https://hshshdjshsj.github.io/kursilab/",null,null],"katalog-langitlab-2":["langitlab","katalog-langitlab-2-data.json",501,1000,7036881,"https://gtdashboard737.github.io/langitlab/",[501,502,503,504,505,506,507,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-langitlab":["langitlab","katalog-langitlab-data.json",1,500,7045206,"https://gtdashboard737.github.io/langitlab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-mentarilab-2":["mentarilab","katalog-mentarilab-2-data.json",501,1000,7064606,"https://gtdashboard737.github.io/mentarilab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-mentarilab":["mentarilab","katalog-mentarilab-data.json",1,500,7070550,"https://gtdashboard737.github.io/mentarilab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-ombaklab-2":["ombaklab","katalog-ombaklab-2-data.json",501,1000,6955390,"https://gtdashboard737.github.io/ombaklab/",null,[999,1000]],"katalog-ombaklab":["ombaklab","katalog-ombaklab-data.json",1,500,7049146,"https://gtdashboard737.github.io/ombaklab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-parfum-2":["parfum","katalog-parfum-data.json",501,1000,11432091,"https://gtlivechat-cpu.github.io/imgpt7/",null,null],"katalog-parfum":["parfum","katalog-parfum-data.json",1,500,11432091,"https://gtlivechat-cpu.github.io/imgpt7/",null,null],"katalog-pijarlab-2":["pijarlab","katalog-pijarlab-2-data.json",501,1000,7044579,"https://gtdashboard737.github.io/pijarlab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-pijarlab":["pijarlab","katalog-pijarlab-data.json",1,500,6405914,"https://gtdashboard737.github.io/pijarlab/",null,null],"katalog-rantalab-2":["rantalab","katalog-rantalab-2-data.json",501,1000,6670852,"https://gtdashboard737.github.io/rantalab/",null,null],"katalog-rantalab":["rantalab","katalog-rantalab-data.json",1,500,6832845,"https://gtdashboard737.github.io/rantalab/",[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,165,166,167,168,169,170,171,172,173,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,280,281,282,283,284,285,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,318,319,320,321,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-tubelab-2":["tubelab","katalog-tubelab-data.json",501,1000,10365350,"https://hshshdjshsj.github.io/tubelab/",null,null],"katalog-tubelab":["tubelab","katalog-tubelab-data.json",1,500,10365350,"https://hshshdjshsj.github.io/tubelab/",null,null],"katalog-ularlab-2":["ularlab","katalog-ularlab-2-data.json",501,1000,6993334,"https://gtdashboard737.github.io/ularlab/",[501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,597,598,599,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000],null],"katalog-ularlab":["ularlab","katalog-ularlab-data.json",1,500,6998720,"https://gtdashboard737.github.io/ularlab/",[1,2,3,4,5,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500],null],"katalog-wifilab-2":["wifilab","katalog-wifilab-data.json",501,1000,10385742,"https://hshshdjshsj.github.io/wifi-lab/",null,null],"katalog-wifilab":["wifilab","katalog-wifilab-data.json",1,500,10385742,"https://hshshdjshsj.github.io/wifi-lab/",null,null]};

function catalogueAddress(url, page, lang, code) {
  const result = new URL('/' + page + '.html', url.origin);
  if (code) result.searchParams.set('produk', code);
  if (lang !== 'id' && lang !== 'x-default') result.searchParams.set('lang', lang);
  return result.href;
}

function catalogueHead(source, url, page, lang, product) {
  const {entry, image, code} = product || {};
  const headEnd = source.indexOf('</head>');
  const body = source.slice(headEnd);
  const bodyOpening = body.slice(0, body.indexOf('>', body.indexOf('<body')) + 1);
  const attr = key => bodyOpening.match(new RegExp(' data-' + key + '-' + lang + '="([^"]*)"'))?.[1] || '';
  const canonical = catalogueAddress(url, page, lang, code);
  const locator = {id:'id_ID', en:'en_US', ms:'ms_MY', fr:'fr_FR', es:'es_ES'};
  const encoded = value => value == null ? '' : escapeMarkup(value);
  const title = entry ? encoded(entry.title || entry.name) : attr('title');
  const description = entry ? encoded(entry.summary || entry.description[0]) : attr('summary');
  const keywords = entry ? encoded(entry.keywords) : attr('keywords');
  const rels = '<link rel="canonical" href="' + encoded(canonical) + '">' + [...languages, 'x-default'].map(language =>
    '<link rel="alternate" hreflang="' + language + '" href="' + encoded(catalogueAddress(url, page, language, code)) + '">').join('');
  const values = {
    description, keywords,
    'og:title':title, 'og:description':description, 'og:url':encoded(canonical),
    'og:locale':locator[lang], 'og:type': product ? 'product' : 'website',
    'twitter:title':title, 'twitter:description':description
  };
  if (image) Object.assign(values, {
    'og:image':encoded(image), 'og:image:alt':encoded(entry.alt),
    'twitter:image':encoded(image), 'twitter:image:alt':encoded(entry.alt), 'twitter:card':'summary_large_image'
  });
  const found = new Set();
  let head = source.slice(0, headEnd).replace(/<!--[\s\S]*?-->|<(script|style|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<title>[^<]*<\/title>|<(link|meta)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, tag => {
    if (title && /^<title>/i.test(tag)) return '<title>' + title + '</title>';
    if (/^<link\s/i.test(tag) && (/\srel="canonical"/i.test(tag) || (/\srel="alternate"/i.test(tag) && /\s(hreflang)=/i.test(tag)))) return '';
    if (!/^<meta\s/i.test(tag)) return tag;
    const key = tag.match(/\s(?:name|property)="([^"]+)"/i)?.[1];
    if (!Object.hasOwn(values, key) || !values[key]) return tag;
    found.add(key);
    return tag.replace(/\scontent=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, () => ' content="' + values[key] + '"');
  });
  for (const [key, value] of Object.entries(values)) {
    if (value && !found.has(key)) head += '<meta ' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '" content="' + value + '">';
  }
  if (!entry) return head + rels + body;
  const details = entry.description.map(paragraph => '<p itemprop="description">' + encoded(paragraph) + '</p>').join('');
  const facts = Array.isArray(entry.facts) ? entry.facts.map(fact => {
    const [label, value, property] = fact;
    return '<dt>' + encoded(label) + '</dt><dd' + (['sku','mpn','category','brand','size'].includes(property) ? ' itemprop="' + property + '"' : '') + '>' + encoded(value) + '</dd>';
  }).join('') : '';
  const contact = new URL('/kontak.html', url.origin);
  contact.searchParams.set('produk', code);
  if (lang !== 'id') contact.searchParams.set('lang', lang);
  const quote = entry.quoteLabel || ['Minta penawaran','Request a quote','Minta sebut harga','Demander un devis','Solicitar presupuesto'][languages.indexOf(lang)];
  const price = entry.priceLabel ? '<p>' + encoded(entry.priceLabel) + '</p>' : '';
  const preview = '<noscript><article class="wrap" lang="' + lang + '" itemscope itemtype="https://schema.org/Product"><h1 itemprop="name">' + encoded(entry.name) + '</h1>' +
    (image ? '<img itemprop="image" src="' + encoded(image) + '" alt="' + encoded(entry.alt || entry.name) + '" width="640" height="360" loading="lazy">' : '') +
    details + (facts ? '<dl>' + facts + '</dl>' : '') + price + '<p><a href="' + encoded(contact.href) + '">' + encoded(quote) + '</a></p></article></noscript>';
  return head.replace(/<html\b([^>]*?)\blang="[^"]*"/i, '<html$1lang="' + lang + '"') + rels + body.replace(/<body(?:\s[^>]*)?>/i, opening => opening + preview);
}

async function catalogueRecord(env, url, config, code, lang) {
  const [series, name, start, end, expanded, imageBase, present, pending] = config;
  const number = Number(code.slice(series.length));
  if (number < start || number > end || (present && !present.includes(number))) return;
  let envelope;
  try { envelope = await verifiedResource(env, url.origin, name); }
  finally { verifiedPackages.delete(name); }
  if (envelope?.encoding !== 'deflate-base64-v1' || envelope.size !== expanded || typeof envelope.data !== 'string' || expanded > 16000000) {
    throw new Error('Invalid catalogue encoding');
  }
  const binary = Uint8Array.fromBase64 ? Uint8Array.fromBase64(envelope.data) : Uint8Array.from(atob(envelope.data), char => char.charCodeAt(0));
  const stream = new Blob([binary]).stream().pipeThrough(new DecompressionStream('deflate'));
  const unpacked = new Uint8Array(expanded);
  const reader = stream.getReader();
  let cursor = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      if (cursor + value.byteLength > expanded) throw new Error('Invalid catalogue expanded size');
      unpacked.set(value, cursor);
      cursor += value.byteLength;
    }
  } catch (error) {
    try { await reader.cancel(); } catch {}
    throw error;
  } finally { reader.releaseLock(); }
  if (cursor !== expanded) throw new Error('Incomplete catalogue');
  const payload = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(unpacked));
  if (payload.series !== series || !Array.isArray(payload.records)) throw new Error('Invalid catalogue records');
  const record = payload.records.find(item => item?.id === number);
  const entry = record?.locales?.[lang];
  if (record?.filename !== code + '.webp' || typeof entry?.name !== 'string' || !Array.isArray(entry.description) ||
      entry.description.some(paragraph => typeof paragraph !== 'string')) return;
  const image = new URL(record.filename, imageBase);
  if (image.protocol !== 'https:' || image.href !== record.image || image.username || image.password || image.search || image.hash) throw new Error('Invalid catalogue image');
  if ((pending?.includes(number) || false) !== (record.identified === false)) throw new Error('Invalid catalogue identity state');
  return {code, entry, image:record.photoAvailable === false ? '' : image.href, identified:record.identified !== false};
}

async function catalogueResponse(request, env, url, page, config) {
  const queries = url.searchParams.getAll('produk');
  const locales = url.searchParams.getAll('lang');
  const validLang = locales.length <= 1 && (!locales.length || languages.includes(locales[0]));
  const lang = validLang && locales[0] || 'id';
  const code = queries.length === 1 && new RegExp('^' + config[0] + '(?:[1-9]\\d{0,2}|1000)$').test(queries[0]) ? queries[0] : '';
  if (validLang && page === 'katalog-parfum-2' && code === 'parfum941') {
    return Response.redirect(catalogueAddress(url, 'parfum-timur-tengah', lang, '124'), 301);
  }
  const headers = new Headers(request.headers);
  for (const key of ['Range','If-Range','If-None-Match','If-Modified-Since']) headers.delete(key);
  const canonical = new URL('/' + page + '.html', url.origin);
  let asset = await env.ASSETS.fetch(new Request(canonical, {method:'GET', headers, redirect:'manual'}));
  const location = asset.headers.get('Location');
  if ([301,302,307,308].includes(asset.status) && location) {
    const destination = new URL(location, canonical);
    if (destination.origin === url.origin && destination.pathname === '/' + page && !destination.search && !destination.hash) {
      await asset.body?.cancel().catch(() => {});
      asset = await env.ASSETS.fetch(new Request(destination, {method:'GET', headers, redirect:'manual'}));
    }
  }
  if (asset.status !== 200 || !asset.body || !/text\/html/i.test(asset.headers.get('Content-Type') || '')) {
    if (request.method !== 'HEAD') return asset;
    await asset.body?.cancel().catch(() => {});
    return new Response(null, asset);
  }
  let product;
  if (code && validLang) {
    try { product = await catalogueRecord(env, url, config, code, lang); }
    catch {
      if (request.method !== 'HEAD') return asset;
      await asset.body?.cancel().catch(() => {});
      return new Response(null, asset);
    }
  }
  const output = new Headers(asset.headers);
  for (const key of ['Content-Length','Content-Encoding','ETag','Last-Modified','Content-Range','Accept-Ranges','Content-MD5','Digest','Content-Digest','Repr-Digest']) output.delete(key);
  const invalid = !validLang || (queries.length && !product);
  if (invalid || product?.identified === false) output.set('X-Robots-Tag', 'noindex, follow');
  if (request.method === 'HEAD') await asset.body.cancel().catch(() => {});
  const body = request.method === 'HEAD' ? null : streamPreview(asset.body, url, page, null, null, null,
    source => catalogueHead(source, url, page, lang, product));
  return new Response(body, {status:invalid ? 404 : 200, headers:output});
}
/* CATALOGUE_SEO_END */

const workbookProductPath = /^\/p\/([lp])(\d{3})\/([lp])([1-9]\d{0,4})(?:\.html)?$/;
function replacementLookup(url, cataloguePage, detailPageName) {
  const products = url.searchParams.getAll(detailPageName === 'produk' ? 'sku' : 'produk');
  const locales = url.searchParams.getAll('lang');
  if (products.length !== 1 || locales.length > 1 || (locales.length && !languages.includes(locales[0]))) return;
  const code = products[0];
  const lang = locales[0] || 'id';
  if (detailPageName === 'produk' && /^(?:LB|PF)\d{3}$/i.test(code)) return [/^LB/i.test(code)?'lab':'perfume',code.toUpperCase(),lang];
  if (detailPageName === 'laboratorium' && /^[1-9]\d{0,4}$/.test(code)) return ['lab',code,lang];
  if (detailPageName?.startsWith('parfum-') && /^[a-zA-Z0-9-]{1,12}$/.test(code)) return ['perfume',code.toUpperCase(),lang];
  const series = cataloguePage && Object.hasOwn(catalogueRoutes,cataloguePage) && catalogueRoutes[cataloguePage];
  if (!series) return;
  const match = /^([a-z]+)([1-9]\d{0,3})$/.exec(code);
  if (!match || match[1] !== series[0] || Number(match[2]) < series[2] || Number(match[2]) > series[3]) return;
  return match[1] === 'jam' || match[1] === 'parfum' ? ['perfume',code.toUpperCase(),lang] : ['lab',code,lang];
}

'use strict';
(() => {
const nouns = {
 "tutup": [
  "closure",
  "Lid",
  "Tudung",
  "Couvercle",
  "Tapa"
 ],
 "rak": [
  "support",
  "Rack",
  "Rak",
  "Portoir",
  "Gradilla"
 ],
 "dudukan": [
  "support",
  "Holder",
  "Pemegang",
  "Support",
  "Soporte"
 ],
 "wadah": [
  "contain",
  "Container",
  "Bekas",
  "Récipient",
  "Recipiente"
 ],
 "kotak": [
  "contain",
  "Box",
  "Kotak",
  "Boîte",
  "Caja"
 ],
 "tabung": [
  "contain",
  "Tube",
  "Tiub",
  "Tube",
  "Tubo"
 ],
 "adaptor": [
  "flow",
  "Adapter",
  "Penyesuai",
  "Adaptateur",
  "Adaptador"
 ],
 "labu": [
  "contain",
  "Flask",
  "Kelalang",
  "Ballon de laboratoire",
  "Matraz"
 ],
 "pelat": [
  "mechanic",
  "Plate",
  "Plat",
  "Plaque",
  "Placa"
 ],
 "baki": [
  "contain",
  "Tray",
  "Dulang",
  "Plateau",
  "Bandeja"
 ],
 "botol": [
  "contain",
  "Bottle",
  "Botol",
  "Flacon",
  "Frasco"
 ],
 "pipet": [
  "flow",
  "Pipette",
  "Pipet",
  "Pipette",
  "Pipeta"
 ],
 "pompa": [
  "flow",
  "Pump",
  "Pam",
  "Pompe",
  "Bomba"
 ],
 "filter": [
  "filter",
  "Filter",
  "Penuras",
  "Filtre",
  "Filtro"
 ],
 "selang": [
  "flow",
  "Hose",
  "Hos",
  "Tuyau souple",
  "Manguera"
 ],
 "batang": [
  "mechanic",
  "Rod",
  "Batang",
  "Tige",
  "Varilla"
 ],
 "pengaduk": [
  "mix",
  "Stirrer",
  "Pengacau",
  "Agitateur",
  "Agitador"
 ],
 "kabel": [
  "electric",
  "Cable",
  "Kabel",
  "Câble",
  "Cable"
 ],
 "troli": [
  "support",
  "Trolley",
  "Troli",
  "Chariot",
  "Carro"
 ],
 "kantong": [
  "contain",
  "Bag",
  "Beg",
  "Sachet",
  "Bolsa"
 ],
 "sambungan": [
  "flow",
  "Fitting",
  "Penyambung",
  "Raccord",
  "Racor"
 ],
 "dispenser": [
  "flow",
  "Dispenser",
  "Pendispens",
  "Distributeur",
  "Dispensador"
 ],
 "kartrid": [
  "general",
  "Cartridge",
  "Kartrij",
  "Cartouche",
  "Cartucho"
 ],
 "cawan": [
  "contain",
  "Dish",
  "Piring makmal",
  "Coupelle",
  "Cápsula"
 ],
 "unit": [
  "general",
  "Unit",
  "Unit",
  "Unité",
  "Unidad"
 ],
 "vial": [
  "contain",
  "Vial",
  "Vial",
  "Fiole",
  "Vial"
 ],
 "sumbat": [
  "closure",
  "Stopper",
  "Penyumbat",
  "Bouchon",
  "Tapón"
 ],
 "pita": [
  "surface",
  "Tape",
  "Pita",
  "Ruban",
  "Cinta"
 ],
 "cincin": [
  "mechanic",
  "Ring",
  "Gelang",
  "Anneau",
  "Anillo"
 ],
 "probe": [
  "meter",
  "Probe",
  "Prob",
  "Sonde",
  "Sonda"
 ],
 "rotor": [
  "mechanic",
  "Rotor",
  "Rotor",
  "Rotor",
  "Rotor"
 ],
 "penutup": [
  "closure",
  "Cover",
  "Penutup",
  "Capot",
  "Cubierta"
 ],
 "pengukur": [
  "meter",
  "Gauge",
  "Alat ukur",
  "Instrument de mesure",
  "Instrumento de medida"
 ],
 "klem": [
  "support",
  "Clamp",
  "Pengapit",
  "Pince de fixation",
  "Abrazadera"
 ],
 "katup": [
  "flow",
  "Valve",
  "Injap",
  "Vanne",
  "Válvula"
 ],
 "pipa": [
  "flow",
  "Pipe",
  "Paip",
  "Conduite",
  "Conducto"
 ],
 "ujung": [
  "general",
  "Tip",
  "Hujung",
  "Embout",
  "Punta"
 ],
 "sensor": [
  "meter",
  "Sensor",
  "Penderia",
  "Capteur",
  "Sensor"
 ],
 "alas": [
  "support",
  "Base",
  "Tapak",
  "Base",
  "Base"
 ],
 "penyangga": [
  "support",
  "Support",
  "Penyokong",
  "Support",
  "Soporte"
 ],
 "meja": [
  "support",
  "Table",
  "Meja",
  "Table",
  "Mesa"
 ],
 "bola": [
  "mechanic",
  "Ball",
  "Bebola",
  "Bille",
  "Bola"
 ],
 "pelindung": [
  "general",
  "Guard",
  "Pelindung",
  "Protection",
  "Protector"
 ],
 "kaca": [
  "general",
  "Glass component",
  "Komponen kaca",
  "Élément en verre",
  "Componente de vidrio"
 ],
 "kepala": [
  "general",
  "Head",
  "Kepala",
  "Tête",
  "Cabezal"
 ],
 "konektor": [
  "general",
  "Connector",
  "Penyambung",
  "Connecteur",
  "Conector"
 ],
 "kabinet": [
  "contain",
  "Cabinet",
  "Kabinet",
  "Armoire",
  "Armario"
 ],
 "bak": [
  "contain",
  "Basin",
  "Takung",
  "Bac",
  "Cubeta"
 ],
 "kondensor": [
  "thermal",
  "Condenser",
  "Pemeluwap",
  "Réfrigérant",
  "Condensador"
 ],
 "sisipan": [
  "general",
  "Insert",
  "Sisipan",
  "Insert",
  "Inserto"
 ],
 "blok": [
  "mechanic",
  "Block",
  "Blok",
  "Bloc",
  "Bloque"
 ],
 "segel": [
  "closure",
  "Seal",
  "Pengedap",
  "Joint",
  "Sello"
 ],
 "tangki": [
  "contain",
  "Tank",
  "Tangki",
  "Réservoir",
  "Depósito"
 ],
 "lemari": [
  "contain",
  "Cabinet",
  "Almari",
  "Armoire",
  "Armario"
 ],
 "modul": [
  "general",
  "Module",
  "Modul",
  "Module",
  "Módulo"
 ],
 "penjepit": [
  "tool",
  "Clamp",
  "Penyepit",
  "Pince",
  "Pinza"
 ],
 "ember": [
  "contain",
  "Bucket",
  "Baldi",
  "Seau",
  "Cubo"
 ],
 "corong": [
  "flow",
  "Funnel",
  "Corong",
  "Entonnoir",
  "Embudo"
 ],
 "manifold": [
  "flow",
  "Manifold",
  "Manifold",
  "Collecteur",
  "Colector"
 ],
 "lampu": [
  "electric",
  "Lamp",
  "Lampu",
  "Lampe",
  "Lámpara"
 ],
 "lembar": [
  "surface",
  "Sheet",
  "Kepingan",
  "Feuille",
  "Lámina"
 ],
 "lembaran": [
  "surface",
  "Sheet",
  "Kepingan",
  "Feuille",
  "Lámina"
 ],
 "pinset": [
  "tool",
  "Tweezers",
  "Penyepit halus",
  "Brucelles",
  "Pinzas de precisión"
 ],
 "gasket": [
  "closure",
  "Gasket",
  "Gasket",
  "Joint",
  "Junta"
 ],
 "paking": [
  "closure",
  "Gasket",
  "Gasket",
  "Joint",
  "Junta"
 ],
 "panel": [
  "general",
  "Panel",
  "Panel",
  "Panneau",
  "Panel"
 ],
 "papan": [
  "support",
  "Board",
  "Papan",
  "Panneau",
  "Tablero"
 ],
 "mikroskop": [
  "optic",
  "Microscope",
  "Mikroskop",
  "Microscope",
  "Microscopio"
 ],
 "klip": [
  "support",
  "Clip",
  "Klip",
  "Clip",
  "Clip"
 ],
 "gulungan": [
  "general",
  "Roll",
  "Gulungan",
  "Rouleau",
  "Rollo"
 ],
 "nosel": [
  "flow",
  "Nozzle",
  "Muncung",
  "Buse",
  "Boquilla"
 ],
 "sarung": [
  "wear",
  "Covering",
  "Sarung",
  "Enveloppe de protection",
  "Funda de protección"
 ],
 "kunci": [
  "tool",
  "Key or wrench",
  "Kunci",
  "Clé",
  "Llave"
 ],
 "pengendali": [
  "general",
  "Controller",
  "Pengawal",
  "Contrôleur",
  "Controlador"
 ],
 "pengontrol": [
  "general",
  "Controller",
  "Pengawal",
  "Contrôleur",
  "Controlador"
 ],
 "pengatur": [
  "general",
  "Controller",
  "Pengawal",
  "Contrôleur",
  "Controlador"
 ],
 "gelas": [
  "contain",
  "Laboratory glassware",
  "Peralatan kaca makmal",
  "Verrerie de laboratoire",
  "Material de vidrio"
 ],
 "sikat": [
  "tool",
  "Brush",
  "Berus",
  "Brosse",
  "Cepillo"
 ],
 "mesin": [
  "general",
  "Machine",
  "Mesin",
  "Machine",
  "Máquina"
 ],
 "silinder": [
  "general",
  "Cylinder",
  "Silinder",
  "Cylindre",
  "Cilindro"
 ],
 "kaset": [
  "contain",
  "Cassette",
  "Kaset",
  "Cassette",
  "Casete"
 ],
 "selubung": [
  "general",
  "Sleeve",
  "Sarung",
  "Gaine",
  "Funda"
 ],
 "selongsong": [
  "general",
  "Sleeve",
  "Sarung",
  "Gaine",
  "Funda"
 ],
 "ruang": [
  "contain",
  "Chamber",
  "Kebuk",
  "Chambre",
  "Cámara"
 ],
 "alu": [
  "tool",
  "Pestle",
  "Alu",
  "Pilon",
  "Pistilo"
 ],
 "pengocok": [
  "mix",
  "Shaker",
  "Penggoncang",
  "Agitateur",
  "Agitador"
 ],
 "keranjang": [
  "contain",
  "Basket",
  "Bakul",
  "Panier",
  "Cesta"
 ],
 "stoples": [
  "contain",
  "Jar",
  "Balang",
  "Bocal",
  "Tarro"
 ],
 "sendok": [
  "tool",
  "Spoon",
  "Sudu",
  "Cuillère",
  "Cuchara"
 ],
 "tas": [
  "contain",
  "Bag",
  "Beg",
  "Sac",
  "Bolsa"
 ],
 "cakram": [
  "mechanic",
  "Disc",
  "Cakera",
  "Disque",
  "Disco"
 ],
 "tudung": [
  "closure",
  "Hood",
  "Tudung",
  "Capot",
  "Cubierta"
 ],
 "braket": [
  "support",
  "Bracket",
  "Pendakap",
  "Équerre de fixation",
  "Soporte de fijación"
 ],
 "keran": [
  "flow",
  "Tap",
  "Pili",
  "Robinet",
  "Llave de paso"
 ],
 "meter": [
  "meter",
  "Meter",
  "Meter",
  "Appareil de mesure",
  "Medidor"
 ],
 "lup": [
  "optic",
  "Magnifier",
  "Kanta pembesar",
  "Loupe",
  "Lupa"
 ],
 "sekop": [
  "tool",
  "Scoop",
  "Pencedok",
  "Pelle de prélèvement",
  "Pala de muestreo"
 ],
 "rumah": [
  "general",
  "Housing",
  "Perumah",
  "Boîtier",
  "Carcasa"
 ],
 "penggiling": [
  "mix",
  "Grinder",
  "Pengisar",
  "Broyeur",
  "Molino"
 ],
 "pendingin": [
  "thermal",
  "Cooling device",
  "Alat penyejuk",
  "Dispositif de refroidissement",
  "Dispositivo de refrigeración"
 ],
 "elektrode": [
  "meter",
  "Electrode",
  "Elektrod",
  "Électrode",
  "Electrodo"
 ],
 "elektroda": [
  "meter",
  "Electrode",
  "Elektrod",
  "Électrode",
  "Electrodo"
 ],
 "rangka": [
  "support",
  "Frame",
  "Rangka",
  "Bâti",
  "Bastidor"
 ],
 "pemanas": [
  "thermal",
  "Heater",
  "Pemanas",
  "Élément chauffant",
  "Calentador"
 ],
 "penguji": [
  "meter",
  "Tester",
  "Penguji",
  "Appareil d’essai",
  "Equipo de ensayo"
 ],
 "catu": [
  "electric",
  "Power supply",
  "Bekalan kuasa",
  "Alimentation électrique",
  "Fuente de alimentación"
 ],
 "pemotong": [
  "tool",
  "Cutter",
  "Pemotong",
  "Outil de coupe",
  "Herramienta de corte"
 ],
 "pengambil": [
  "tool",
  "Sampler",
  "Pensampel",
  "Outil de prélèvement",
  "Muestreador"
 ],
 "buret": [
  "flow",
  "Burette",
  "Buret",
  "Burette",
  "Bureta"
 ],
 "kapiler": [
  "flow",
  "Capillary",
  "Kapilari",
  "Capillaire",
  "Capilar"
 ],
 "platform": [
  "support",
  "Platform",
  "Pelantar",
  "Plateforme",
  "Plataforma"
 ],
 "film": [
  "surface",
  "Film",
  "Filem",
  "Film",
  "Película"
 ],
 "poros": [
  "mechanic",
  "Shaft",
  "Aci",
  "Arbre",
  "Eje"
 ],
 "mangkuk": [
  "contain",
  "Bowl",
  "Mangkuk",
  "Bol",
  "Cuenco"
 ],
 "bilah": [
  "mechanic",
  "Blade",
  "Bilah",
  "Lame",
  "Hoja"
 ],
 "inkubator": [
  "thermal",
  "Incubator",
  "Inkubator",
  "Incubateur",
  "Incubadora"
 ],
 "sel": [
  "general",
  "Cell",
  "Sel",
  "Cellule",
  "Celda"
 ],
 "saringan": [
  "filter",
  "Filter",
  "Penapis",
  "Filtre",
  "Filtro"
 ],
 "penyaring": [
  "filter",
  "Filter",
  "Penapis",
  "Filtre",
  "Filtro"
 ],
 "roda": [
  "mechanic",
  "Wheel",
  "Roda",
  "Roue",
  "Rueda"
 ],
 "pengering": [
  "thermal",
  "Dryer",
  "Pengering",
  "Dispositif de séchage",
  "Secador"
 ],
 "ayakan": [
  "filter",
  "Sieve",
  "Ayak",
  "Tamis",
  "Tamiz"
 ],
 "membran": [
  "general",
  "Membrane",
  "Membran",
  "Membrane",
  "Membrana"
 ],
 "gayung": [
  "contain",
  "Dipper",
  "Pencedok",
  "Louche",
  "Cucharón"
 ],
 "kolom": [
  "general",
  "Column",
  "Turus",
  "Colonne",
  "Columna"
 ],
 "badan": [
  "general",
  "Body",
  "Badan",
  "Corps",
  "Cuerpo"
 ],
 "jas": [
  "wear",
  "Coat",
  "Kot",
  "Blouse",
  "Bata"
 ],
 "rakitan": [
  "general",
  "Assembly",
  "Pemasangan",
  "Ensemble",
  "Conjunto"
 ],
 "kain": [
  "surface",
  "Fabric",
  "Kain",
  "Tissu",
  "Tejido"
 ],
 "jaring": [
  "surface",
  "Mesh",
  "Jejaring",
  "Filet",
  "Malla"
 ],
 "sakelar": [
  "electric",
  "Switch",
  "Suis",
  "Interrupteur",
  "Interruptor"
 ],
 "kuvet": [
  "optic",
  "Cuvette",
  "Kuvet",
  "Cuve optique",
  "Cubeta óptica"
 ],
 "kaki": [
  "support",
  "Foot or leg",
  "Kaki",
  "Pied",
  "Pie"
 ],
 "statif": [
  "support",
  "Laboratory stand",
  "Kaki retort",
  "Statif",
  "Soporte de laboratorio"
 ],
 "mikropipet": [
  "flow",
  "Micropipette",
  "Mikropipet",
  "Micropipette",
  "Micropipeta"
 ],
 "jeriken": [
  "contain",
  "Jerrycan",
  "Jerikan",
  "Bidon",
  "Bidón"
 ],
 "penganalisis": [
  "meter",
  "Analyzer",
  "Penganalisis",
  "Analyseur",
  "Analizador"
 ],
 "ambalan": [
  "support",
  "Shelf",
  "Para",
  "Étagère",
  "Estante"
 ],
 "sepatu": [
  "wear",
  "Footwear",
  "Kasut",
  "Chaussures",
  "Calzado"
 ],
 "monitor": [
  "meter",
  "Monitor",
  "Pemantau",
  "Moniteur",
  "Monitor"
 ],
 "bantalan": [
  "mechanic",
  "Pad or bearing",
  "Pelapik atau galas",
  "Élément d’appui",
  "Elemento de apoyo"
 ],
 "pengikis": [
  "tool",
  "Scraper",
  "Pengikis",
  "Grattoir",
  "Rascador"
 ],
 "kertas": [
  "surface",
  "Paper",
  "Kertas",
  "Papier",
  "Papel"
 ],
 "kaleng": [
  "contain",
  "Can",
  "Tin",
  "Boîte",
  "Lata"
 ],
 "pegangan": [
  "mechanic",
  "Handle",
  "Pemegang",
  "Poignée",
  "Mango"
 ],
 "gagang": [
  "mechanic",
  "Handle",
  "Pemegang",
  "Poignée",
  "Mango"
 ],
 "pengisi": [
  "flow",
  "Filler",
  "Pengisi",
  "Dispositif de remplissage",
  "Dispositivo de llenado"
 ],
 "celemek": [
  "wear",
  "Apron",
  "Apron",
  "Tablier",
  "Delantal"
 ],
 "lengan": [
  "mechanic",
  "Arm",
  "Lengan",
  "Bras",
  "Brazo"
 ],
 "perangkap": [
  "general",
  "Trap",
  "Perangkap",
  "Piège",
  "Trampa"
 ],
 "rel": [
  "support",
  "Rail",
  "Rel",
  "Rail",
  "Carril"
 ],
 "tali": [
  "general",
  "Cord",
  "Tali",
  "Cordon",
  "Cordón"
 ],
 "reservoir": [
  "contain",
  "Reservoir",
  "Takungan",
  "Réservoir",
  "Depósito"
 ],
 "elemen": [
  "general",
  "Element",
  "Elemen",
  "Élément",
  "Elemento"
 ],
 "sekrup": [
  "mechanic",
  "Screw",
  "Skru",
  "Vis",
  "Tornillo"
 ],
 "baju": [
  "wear",
  "Garment",
  "Pakaian",
  "Vêtement",
  "Prenda"
 ],
 "pembuka": [
  "tool",
  "Opener",
  "Pembuka",
  "Outil d’ouverture",
  "Herramienta de apertura"
 ],
 "bejana": [
  "contain",
  "Vessel",
  "Bejana",
  "Récipient",
  "Recipiente"
 ],
 "oven": [
  "thermal",
  "Oven",
  "Ketuhar",
  "Étuve",
  "Estufa de laboratorio"
 ],
 "pencuci": [
  "general",
  "Washer",
  "Pencuci",
  "Dispositif de lavage",
  "Dispositivo de lavado"
 ],
 "dongkrak": [
  "support",
  "Jack",
  "Bicu",
  "Cric",
  "Gato elevador"
 ],
 "rol": [
  "mechanic",
  "Roller",
  "Penggelek",
  "Rouleau",
  "Rodillo"
 ],
 "bingkai": [
  "support",
  "Frame",
  "Bingkai",
  "Cadre",
  "Marco"
 ],
 "paket": [
  "general",
  "Set",
  "Set",
  "Ensemble",
  "Juego"
 ],
 "koper": [
  "contain",
  "Case",
  "Beg peralatan",
  "Mallette",
  "Maletín"
 ],
 "magnet": [
  "mechanic",
  "Magnet",
  "Magnet",
  "Aimant",
  "Imán"
 ],
 "penahan": [
  "support",
  "Retainer",
  "Penahan",
  "Dispositif de retenue",
  "Retenedor"
 ],
 "strip": [
  "surface",
  "Strip",
  "Jalur",
  "Bande",
  "Tira"
 ],
 "soket": [
  "general",
  "Socket",
  "Soket",
  "Douille",
  "Receptáculo"
 ],
 "spatula": [
  "tool",
  "Spatula",
  "Spatula",
  "Spatule",
  "Espátula"
 ],
 "spuit": [
  "flow",
  "Syringe",
  "Picagari",
  "Seringue",
  "Jeringa"
 ],
 "pena": [
  "general",
  "Pen",
  "Pen",
  "Stylo",
  "Bolígrafo"
 ],
 "penangas": [
  "thermal",
  "Bath",
  "Mandian",
  "Bain",
  "Baño"
 ],
 "impeler": [
  "mix",
  "Impeller",
  "Pendesak",
  "Turbine",
  "Impulsor"
 ],
 "penggerak": [
  "mechanic",
  "Drive",
  "Pemacu",
  "Entraînement",
  "Accionamiento"
 ],
 "motor": [
  "mechanic",
  "Drive",
  "Pemacu",
  "Entraînement",
  "Accionamiento"
 ],
 "mixer": [
  "mix",
  "Mixer",
  "Pengadun",
  "Mélangeur",
  "Mezclador"
 ],
 "kontainer": [
  "contain",
  "Container",
  "Bekas",
  "Conteneur",
  "Contenedor"
 ],
 "penerima": [
  "general",
  "Receiver",
  "Penerima",
  "Récepteur",
  "Receptor"
 ],
 "sabuk": [
  "mechanic",
  "Belt",
  "Tali sawat",
  "Courroie",
  "Correa"
 ],
 "penetes": [
  "flow",
  "Dropper",
  "Penitis",
  "Compte-gouttes",
  "Cuentagotas"
 ],
 "fotometer": [
  "meter",
  "Photometer",
  "Fotometer",
  "Photomètre",
  "Fotómetro"
 ],
 "sterilisator": [
  "general",
  "Sterilizer",
  "Pensteril",
  "Stérilisateur",
  "Esterilizador"
 ],
 "lensa": [
  "optic",
  "Lens",
  "Kanta",
  "Lentille",
  "Lente"
 ],
 "regulator": [
  "general",
  "Regulator",
  "Pengawal selia",
  "Régulateur",
  "Regulador"
 ],
 "pemberat": [
  "mechanic",
  "Weight",
  "Pemberat",
  "Poids",
  "Pesa"
 ],
 "aspirator": [
  "flow",
  "Aspirator",
  "Aspirator",
  "Aspirateur",
  "Aspirador"
 ],
 "tisu": [
  "surface",
  "Wipe",
  "Tisu",
  "Lingette",
  "Toallita"
 ],
 "kerucut": [
  "general",
  "Cone",
  "Kon",
  "Cône",
  "Cono"
 ],
 "tempat": [
  "contain",
  "Holder or receptacle",
  "Bekas atau tempat letak",
  "Support ou récipient",
  "Soporte o recipiente"
 ],
 "kopling": [
  "mechanic",
  "Coupling",
  "Gandingan",
  "Accouplement",
  "Acoplamiento"
 ],
 "perangkat": [
  "general",
  "Device",
  "Peranti",
  "Dispositif",
  "Dispositivo"
 ],
 "stasiun": [
  "general",
  "Station",
  "Stesen",
  "Station",
  "Estación"
 ],
 "baterai": [
  "electric",
  "Battery",
  "Bateri",
  "Batterie",
  "Batería"
 ],
 "krus": [
  "contain",
  "Crucible",
  "Krusibel",
  "Creuset",
  "Crisol"
 ],
 "tiang": [
  "support",
  "Post",
  "Tiang",
  "Montant",
  "Columna de soporte"
 ],
 "ekstraktor": [
  "general",
  "Extractor",
  "Pengekstrak",
  "Extracteur",
  "Extractor"
 ],
 "ampul": [
  "contain",
  "Ampoule",
  "Ampul",
  "Ampoule",
  "Ampolla"
 ]
};
const specifics = {
 "kotak penyimpanan": [
  "contain",
  "Storage box",
  "Kotak penyimpanan",
  "Boîte de rangement",
  "Caja de almacenamiento"
 ],
 "kantong sampel": [
  "contain",
  "Sample bag",
  "Beg sampel",
  "Sachet de prélèvement",
  "Bolsa para muestras"
 ],
 "ujung pipet": [
  "flow",
  "Pipette tip",
  "Tip pipet",
  "Embout de pipette",
  "Punta de pipeta"
 ],
 "pengaduk magnetik": [
  "mix",
  "Magnetic stirrer",
  "Pengacau magnet",
  "Agitateur magnétique",
  "Agitador magnético"
 ],
 "labu kaca": [
  "contain",
  "Glass flask",
  "Kelalang kaca",
  "Ballon en verre",
  "Matraz de vidrio"
 ],
 "kartrid filter": [
  "filter",
  "Filter cartridge",
  "Kartrij penuras",
  "Cartouche filtrante",
  "Cartucho filtrante"
 ],
 "tutup wadah": [
  "closure",
  "Container lid",
  "Penutup bekas",
  "Couvercle de récipient",
  "Tapa de recipiente"
 ],
 "tutup botol": [
  "closure",
  "Bottle cap",
  "Penutup botol",
  "Bouchon de flacon",
  "Tapón de frasco"
 ],
 "pipet tetes": [
  "flow",
  "Dropping pipette",
  "Pipet penitis",
  "Pipette compte-gouttes",
  "Pipeta cuentagotas"
 ],
 "blok pemanas": [
  "thermal",
  "Heating block",
  "Blok pemanas",
  "Bloc chauffant",
  "Bloque calefactor"
 ],
 "tabung kaca": [
  "contain",
  "Glass tube",
  "Tiub kaca",
  "Tube en verre",
  "Tubo de vidrio"
 ],
 "kondensor kaca": [
  "thermal",
  "Glass condenser",
  "Pemeluwap kaca",
  "Réfrigérant en verre",
  "Condensador de vidrio"
 ],
 "dudukan tabung": [
  "support",
  "Tube holder",
  "Pemegang tiub",
  "Support de tube",
  "Soporte para tubos"
 ],
 "wadah sampel": [
  "contain",
  "Sample container",
  "Bekas sampel",
  "Récipient à échantillon",
  "Recipiente para muestras"
 ],
 "rak ujung pipet": [
  "support",
  "Pipette tip rack",
  "Rak tip pipet",
  "Portoir pour embouts de pipette",
  "Gradilla para puntas de pipeta"
 ],
 "sensor suhu": [
  "meter",
  "Temperature sensor",
  "Penderia suhu",
  "Capteur de température",
  "Sensor de temperatura"
 ],
 "vial kaca": [
  "contain",
  "Glass vial",
  "Vial kaca",
  "Flacon en verre",
  "Vial de vidrio"
 ],
 "botol kaca": [
  "contain",
  "Glass bottle",
  "Botol kaca",
  "Bouteille en verre",
  "Botella de vidrio"
 ],
 "cincin segel": [
  "closure",
  "Sealing ring",
  "Gelang pengedap",
  "Joint annulaire",
  "Anillo de sellado"
 ],
 "kotak pendingin": [
  "thermal",
  "Cool box",
  "Kotak penyejuk",
  "Glacière",
  "Nevera portátil"
 ],
 "bak cuci": [
  "contain",
  "Sink",
  "Sinki",
  "Évier",
  "Fregadero"
 ],
 "sendok sampel": [
  "tool",
  "Sampling spoon",
  "Sudu pengambilan sampel",
  "Cuillère de prélèvement",
  "Cuchara de muestreo"
 ],
 "sekop sampel": [
  "tool",
  "Sampling scoop",
  "Pencedok sampel",
  "Pelle de prélèvement",
  "Pala de muestreo"
 ],
 "konektor selang": [
  "flow",
  "Hose connector",
  "Penyambung hos",
  "Raccord pour tuyau souple",
  "Conector de manguera"
 ],
 "sambungan selang": [
  "flow",
  "Hose fitting",
  "Penyambung hos",
  "Raccord pour tuyau souple",
  "Racor para manguera"
 ],
 "adaptor daya": [
  "electric",
  "Power adapter",
  "Penyesuai kuasa",
  "Adaptateur d’alimentation",
  "Adaptador de alimentación"
 ],
 "tutup kotak": [
  "closure",
  "Box lid",
  "Penutup kotak",
  "Couvercle de boîte",
  "Tapa de caja"
 ],
 "rotor sentrifus": [
  "mechanic",
  "Centrifuge rotor",
  "Rotor empar",
  "Rotor de centrifugeuse",
  "Rotor de centrífuga"
 ],
 "poros pengaduk": [
  "mix",
  "Stirrer shaft",
  "Aci pengacau",
  "Arbre d’agitateur",
  "Eje de agitación"
 ],
 "rak kawat": [
  "support",
  "Wire rack",
  "Rak dawai",
  "Support en fil métallique",
  "Rejilla de alambre"
 ],
 "rak mikrotabung": [
  "support",
  "Microtube rack",
  "Rak mikrotiub",
  "Portoir pour microtubes",
  "Gradilla para microtubos"
 ],
 "kabel daya": [
  "electric",
  "Power cable",
  "Kabel kuasa",
  "Câble d’alimentation",
  "Cable de alimentación"
 ],
 "baki pewarnaan": [
  "contain",
  "Staining tray",
  "Dulang pewarnaan",
  "Bac de coloration",
  "Cubeta de tinción"
 ],
 "unit filtrasi": [
  "filter",
  "Filtration unit",
  "Unit penurasan",
  "Unité de filtration",
  "Unidad de filtración"
 ],
 "kotak ujung pipet": [
  "contain",
  "Pipette tip box",
  "Kotak tip pipet",
  "Boîte à embouts de pipette",
  "Caja para puntas de pipeta"
 ],
 "kotak angkut": [
  "contain",
  "Transport box",
  "Kotak pengangkutan",
  "Boîte de transport",
  "Caja de transporte"
 ],
 "lampu uv": [
  "optic",
  "UV lamp",
  "Lampu UV",
  "Lampe UV",
  "Lámpara UV"
 ],
 "rumah filter": [
  "filter",
  "Filter housing",
  "Perumah penuras",
  "Corps de filtre",
  "Carcasa de filtro"
 ],
 "troli rak": [
  "support",
  "Shelving trolley",
  "Troli berpara",
  "Chariot à étagères",
  "Carro con estantes"
 ],
 "rak pipet": [
  "support",
  "Pipette rack",
  "Rak pipet",
  "Portoir pour pipettes",
  "Soporte para pipetas"
 ],
 "selang pompa": [
  "flow",
  "Pump tubing",
  "Tiub pam",
  "Tuyau de pompe",
  "Tubo de bomba"
 ],
 "sambungan kaca": [
  "flow",
  "Glass joint",
  "Sambungan kaca",
  "Raccord en verre",
  "Unión de vidrio"
 ],
 "cakram filter": [
  "filter",
  "Filter disc",
  "Cakera penuras",
  "Disque filtrant",
  "Disco filtrante"
 ],
 "troli platform": [
  "support",
  "Platform trolley",
  "Troli platform",
  "Chariot à plateau",
  "Carro de plataforma"
 ],
 "labu schlenk": [
  "contain",
  "Schlenk flask",
  "Kelalang Schlenk",
  "Ballon de Schlenk",
  "Matraz de Schlenk"
 ],
 "pengisi pipet": [
  "flow",
  "Pipette filler",
  "Pengisi pipet",
  "Propipette",
  "Auxiliar de pipeteo"
 ],
 "pinset presisi": [
  "tool",
  "Precision tweezers",
  "Penyepit jitu",
  "Pince de précision",
  "Pinzas de precisión"
 ],
 "wadah vakum": [
  "contain",
  "Vacuum vessel",
  "Bekas vakum",
  "Enceinte à vide",
  "Recipiente de vacío"
 ],
 "sikat pembersih": [
  "tool",
  "Cleaning brush",
  "Berus pembersih",
  "Brosse de nettoyage",
  "Cepillo de limpieza"
 ],
 "dudukan filter": [
  "filter",
  "Filter holder",
  "Pemegang penuras",
  "Porte-filtre",
  "Portafiltros"
 ],
 "modul sensor": [
  "meter",
  "Sensor module",
  "Modul penderia",
  "Module de capteur",
  "Módulo sensor"
 ],
 "gayung sampel": [
  "tool",
  "Sampling dipper",
  "Pencedok sampel",
  "Louche de prélèvement",
  "Cazo de muestreo"
 ],
 "elemen pemanas": [
  "thermal",
  "Heating element",
  "Elemen pemanas",
  "Élément chauffant",
  "Elemento calefactor"
 ],
 "dudukan pipet": [
  "support",
  "Pipette holder",
  "Pemegang pipet",
  "Support de pipette",
  "Soporte para pipetas"
 ],
 "tas angkut": [
  "contain",
  "Carrying bag",
  "Beg pembawa",
  "Sac de transport",
  "Bolsa de transporte"
 ],
 "kantong limbah": [
  "contain",
  "Waste bag",
  "Beg sisa",
  "Sac à déchets",
  "Bolsa para residuos"
 ],
 "jas laboratorium": [
  "wear",
  "Laboratory coat",
  "Kot makmal",
  "Blouse de laboratoire",
  "Bata de laboratorio"
 ],
 "wadah penyimpanan": [
  "contain",
  "Storage container",
  "Bekas penyimpanan",
  "Récipient de stockage",
  "Recipiente de almacenamiento"
 ],
 "ember laboratorium": [
  "contain",
  "Laboratory bucket",
  "Baldi makmal",
  "Seau de laboratoire",
  "Cubo de laboratorio"
 ],
 "tabung mikro": [
  "contain",
  "Microtube",
  "Mikrotiub",
  "Microtube",
  "Microtubo"
 ],
 "probe ph": [
  "meter",
  "pH probe",
  "Prob pH",
  "Sonde de pH",
  "Sonda de pH"
 ],
 "adaptor kaca": [
  "flow",
  "Glass adapter",
  "Penyesuai kaca",
  "Adaptateur en verre",
  "Adaptador de vidrio"
 ],
 "ampul kaca": [
  "contain",
  "Glass ampoule",
  "Ampul kaca",
  "Ampoule en verre",
  "Ampolla de vidrio"
 ],
 "pengocok vorteks": [
  "mix",
  "Vortex mixer",
  "Pengadun vorteks",
  "Agitateur vortex",
  "Agitador vórtex"
 ],
 "kapiler kaca": [
  "flow",
  "Glass capillary",
  "Kapilari kaca",
  "Capillaire en verre",
  "Capilar de vidrio"
 ],
 "wadah dewar": [
  "thermal",
  "Dewar vessel",
  "Bekas Dewar",
  "Vase de Dewar",
  "Vaso Dewar"
 ],
 "rak pengering": [
  "support",
  "Drying rack",
  "Rak pengering",
  "Égouttoir de séchage",
  "Gradilla de secado"
 ],
 "dudukan mikroskop": [
  "support",
  "Microscope stand",
  "Penyangga mikroskop",
  "Support de microscope",
  "Soporte para microscopio"
 ],
 "tutup krus": [
  "closure",
  "Crucible lid",
  "Penutup mangkuk pijar",
  "Couvercle de creuset",
  "Tapa de crisol"
 ],
 "membran filter": [
  "filter",
  "Filter membrane",
  "Membran penuras",
  "Membrane filtrante",
  "Membrana filtrante"
 ],
 "dudukan corong": [
  "support",
  "Funnel holder",
  "Pemegang corong",
  "Support pour entonnoir",
  "Soporte para embudo"
 ],
 "sel konduktivitas": [
  "meter",
  "Conductivity cell",
  "Sel kekonduksian",
  "Cellule de conductivité",
  "Celda de conductividad"
 ],
 "labu kultur": [
  "contain",
  "Culture flask",
  "Kelalang kultur",
  "Flacon de culture",
  "Matraz de cultivo"
 ],
 "tutup silikon": [
  "closure",
  "Silicone cap",
  "Penutup silikon",
  "Bouchon en silicone",
  "Tapón de silicona"
 ],
 "sambungan pipa": [
  "flow",
  "Pipe joint",
  "Sambungan paip",
  "Raccord de tuyauterie",
  "Unión de tubería"
 ],
 "botol semprot": [
  "contain",
  "Spray bottle",
  "Botol semburan",
  "Flacon pulvérisateur",
  "Frasco pulverizador"
 ],
 "segel vakum": [
  "closure",
  "Vacuum seal",
  "Pengedap vakum",
  "Joint d’étanchéité pour vide",
  "Junta de vacío"
 ],
 "pipet volumetrik": [
  "flow",
  "Volumetric pipette",
  "Pipet volumetrik",
  "Pipette jaugée",
  "Pipeta aforada"
 ],
 "stoples kaca": [
  "contain",
  "Glass jar",
  "Balang kaca",
  "Bocal en verre",
  "Tarro de vidrio"
 ],
 "selang spiral": [
  "flow",
  "Spiral hose",
  "Hos berlingkar",
  "Tuyau spiralé",
  "Manguera en espiral"
 ],
 "corong kaca": [
  "flow",
  "Glass funnel",
  "Corong kaca",
  "Entonnoir en verre",
  "Embudo de vidrio"
 ],
 "kolom distilasi": [
  "flow",
  "Distillation column",
  "Turus penyulingan",
  "Colonne de distillation",
  "Columna de destilación"
 ],
 "penggerak pompa": [
  "mechanic",
  "Pump drive",
  "Pemacu pam",
  "Entraînement de pompe",
  "Accionamiento de bomba"
 ],
 "pengocok orbital": [
  "mix",
  "Orbital shaker",
  "Penggoncang orbit",
  "Agitateur orbital",
  "Agitador orbital"
 ],
 "filter optik": [
  "optic",
  "Optical filter",
  "Penuras optik",
  "Filtre optique",
  "Filtro óptico"
 ],
 "pencuci pipet": [
  "tool",
  "Pipette washer",
  "Pencuci pipet",
  "Lave-pipettes",
  "Lavapipetas"
 ],
 "pemancar tekanan": [
  "meter",
  "Pressure transmitter",
  "Pemancar tekanan",
  "Transmetteur de pression",
  "Transmisor de presión"
 ],
 "silinder ukur": [
  "meter",
  "Graduated cylinder",
  "Silinder penyukat",
  "Éprouvette graduée",
  "Probeta graduada"
 ],
 "wadah timbang": [
  "contain",
  "Weighing container",
  "Bekas penimbangan",
  "Récipient de pesée",
  "Recipiente para pesaje"
 ],
 "kolom kromatografi": [
  "flow",
  "Chromatography column",
  "Turus kromatografi",
  "Colonne de chromatographie",
  "Columna cromatográfica"
 ],
 "pengering vakum": [
  "thermal",
  "Vacuum dryer",
  "Pengering vakum",
  "Sécheur sous vide",
  "Secador al vacío"
 ],
 "pengukur aliran": [
  "meter",
  "Flow meter",
  "Meter aliran",
  "Débitmètre",
  "Caudalímetro"
 ],
 "kepala pompa": [
  "flow",
  "Pump head",
  "Kepala pam",
  "Tête de pompe",
  "Cabezal de bomba"
 ],
 "pengikis sel": [
  "tool",
  "Cell scraper",
  "Pengikis sel",
  "Grattoir à cellules",
  "Raspador celular"
 ],
 "buret kaca": [
  "flow",
  "Glass burette",
  "Buret kaca",
  "Burette en verre",
  "Bureta de vidrio"
 ],
 "tutup desikator": [
  "closure",
  "Desiccator lid",
  "Penutup desikator",
  "Couvercle de dessiccateur",
  "Tapa de desecador"
 ],
 "elektroda ph": [
  "meter",
  "pH electrode",
  "Elektrod pH",
  "Électrode de pH",
  "Electrodo de pH"
 ],
 "pengatur waktu": [
  "meter",
  "Timer",
  "Pemasa",
  "Minuterie",
  "Temporizador"
 ],
 "kuvet kuarsa": [
  "optic",
  "Quartz cuvette",
  "Kuvet kuarza",
  "Cuve en quartz",
  "Cubeta de cuarzo"
 ],
 "kotak limbah": [
  "contain",
  "Waste box",
  "Kotak sisa",
  "Boîte à déchets",
  "Caja para residuos"
 ],
 "wadah reaksi": [
  "contain",
  "Reaction vessel",
  "Bekas tindak balas",
  "Récipient de réaction",
  "Recipiente de reacción"
 ],
 "rak tabung sentrifus": [
  "support",
  "Centrifuge tube rack",
  "Rak tiub empar",
  "Portoir pour tubes à centrifuger",
  "Gradilla para tubos de centrífuga"
 ],
 "catu daya elektroforesis": [
  "electric",
  "Electrophoresis power supply",
  "Bekalan kuasa elektroforesis",
  "Générateur pour électrophorèse",
  "Fuente de alimentación para electroforesis"
 ],
 "unit filtrasi vakum": [
  "filter",
  "Vacuum filtration unit",
  "Unit penurasan vakum",
  "Unité de filtration sous vide",
  "Unidad de filtración al vacío"
 ],
 "pompa vakum manual": [
  "flow",
  "Hand-operated vacuum pump",
  "Pam vakum tangan",
  "Pompe à vide manuelle",
  "Bomba de vacío manual"
 ],
 "selang pompa peristaltik": [
  "flow",
  "Peristaltic pump tubing",
  "Tiub pam peristaltik",
  "Tuyau de pompe péristaltique",
  "Tubo para bomba peristáltica"
 ],
 "kertas saring kualitatif": [
  "filter",
  "Qualitative filter paper",
  "Kertas turas kualitatif",
  "Papier filtre qualitatif",
  "Papel de filtro cualitativo"
 ],
 "sarung tangan kriogenik": [
  "wear",
  "Cryogenic gloves",
  "Sarung tangan kriogenik",
  "Gants cryogéniques",
  "Guantes criogénicos"
 ],
 "sarung tangan tahan sayat": [
  "wear",
  "Cut-resistant gloves",
  "Sarung tangan tahan potong",
  "Gants résistants aux coupures",
  "Guantes resistentes a los cortes"
 ],
 "sarung tangan tahan dingin": [
  "wear",
  "Cold-resistant gloves",
  "Sarung tangan tahan sejuk",
  "Gants de protection contre le froid",
  "Guantes de protección contra el frío"
 ],
 "lensa objektif": [
  "optic",
  "Objective lens",
  "Kanta objektif",
  "Objectif optique",
  "Lente objetivo"
 ],
 "meja aliran laminar": [
  "general",
  "Laminar flow bench",
  "Meja aliran lamina",
  "Poste à flux laminaire",
  "Cabina de flujo laminar"
 ],
 "ruang uji iklim": [
  "general",
  "Climatic test chamber",
  "Kebuk ujian iklim",
  "Enceinte d’essais climatiques",
  "Cámara de ensayos climáticos"
 ],
 "penguji titik leleh": [
  "meter",
  "Melting point tester",
  "Alat uji takat lebur",
  "Appareil de mesure du point de fusion",
  "Aparato de punto de fusión"
 ],
 "kolom distilasi vigreux": [
  "flow",
  "Vigreux distillation column",
  "Turus penyulingan Vigreux",
  "Colonne à distiller de Vigreux",
  "Columna de destilación Vigreux"
 ],
 "filter serat kaca": [
  "filter",
  "Glass fibre filter",
  "Penuras gentian kaca",
  "Filtre en fibres de verre",
  "Filtro de fibra de vidrio"
 ],
 "batang pengaduk magnetik": [
  "mix",
  "Magnetic stir bar",
  "Bar pengacau magnet",
  "Barreau agitateur magnétique",
  "Barra de agitación magnética"
 ],
 "bola pengisap pipet": [
  "flow",
  "Pipette bulb",
  "Bebuli penyedut pipet",
  "Poire à pipeter",
  "Pera para pipeta"
 ],
 "tabung sampel nmr": [
  "contain",
  "NMR sample tube",
  "Tiub sampel NMR",
  "Tube à échantillon pour RMN",
  "Tubo de muestras para RMN"
 ],
 "klem buret ganda": [
  "support",
  "Double burette clamp",
  "Pengapit buret berganda",
  "Pince double pour burettes",
  "Pinza doble para buretas"
 ],
 "kartrid pemurni air": [
  "filter",
  "Water purification cartridge",
  "Kartrij penulen air",
  "Cartouche de purification d’eau",
  "Cartucho de purificación de agua"
 ],
 "kertas saring silinder": [
  "filter",
  "Cylindrical filter paper",
  "Kertas turas silinder",
  "Papier filtre cylindrique",
  "Papel de filtro cilíndrico"
 ],
 "sarung tangan": [
  "wear",
  "Gloves",
  "Sarung tangan",
  "Gants",
  "Guantes"
 ],
 "gelas ukur": [
  "meter",
  "Graduated cylinder",
  "Silinder penyukat",
  "Éprouvette graduée",
  "Probeta graduada"
 ],
 "labu ukur": [
  "meter",
  "Volumetric flask",
  "Kelalang volumetrik",
  "Fiole jaugée",
  "Matraz aforado"
 ],
 "labu erlenmeyer": [
  "contain",
  "Erlenmeyer flask",
  "Kelalang Erlenmeyer",
  "Fiole Erlenmeyer",
  "Matraz Erlenmeyer"
 ],
 "cawan petri": [
  "contain",
  "Petri dish",
  "Piring Petri",
  "Boîte de Petri",
  "Placa de Petri"
 ],
 "batang pengaduk": [
  "mix",
  "Stirring rod",
  "Batang pengacau",
  "Baguette d’agitation",
  "Varilla agitadora"
 ],
 "rak mikropipet": [
  "support",
  "Micropipette rack",
  "Rak mikropipet",
  "Portoir pour micropipettes",
  "Gradilla para micropipetas"
 ],
 "tabung sentrifus": [
  "contain",
  "Centrifuge tube",
  "Tiub empar",
  "Tube à centrifuger",
  "Tubo de centrífuga"
 ],
 "kondensor kaca spiral": [
  "thermal",
  "Spiral glass condenser",
  "Pemeluwap kaca berpilin",
  "Réfrigérant en verre à serpentin",
  "Condensador de vidrio con serpentín"
 ],
 "gelas beker": [
  "contain",
  "Beaker",
  "Bikar",
  "Bécher",
  "Vaso de precipitados"
 ],
 "kaca objek": [
  "optic",
  "Microscope slide",
  "Slaid mikroskop",
  "Lame porte-objet",
  "Portaobjetos"
 ],
 "kaca penutup preparat": [
  "optic",
  "Microscope coverslip",
  "Kaca penutup slaid",
  "Lamelle couvre-objet",
  "Cubreobjetos"
 ],
 "kaca pembesar": [
  "optic",
  "Magnifying glass",
  "Kanta pembesar",
  "Loupe",
  "Lupa"
 ],
 "alat ukur": [
  "meter",
  "Measuring instrument",
  "Alat ukur",
  "Instrument de mesure",
  "Instrumento de medida"
 ],
 "alat uji": [
  "meter",
  "Testing instrument",
  "Alat uji",
  "Appareil d’essai",
  "Equipo de ensayo"
 ],
 "rak tabung": [
  "support",
  "Tube rack",
  "Rak tiub",
  "Portoir pour tubes",
  "Gradilla para tubos"
 ],
 "kotak sarung tangan": [
  "contain",
  "Glove box",
  "Kotak sarung tangan",
  "Boîte à gants",
  "Caja de guantes"
 ],
 "tabung sampel": [
  "contain",
  "Sample tube",
  "Tiub sampel",
  "Tube à échantillon",
  "Tubo de muestras"
 ],
 "pengambil sampel": [
  "tool",
  "Sampler",
  "Pensampel",
  "Préleveur",
  "Muestreador"
 ],
 "kaki tiga": [
  "support",
  "Tripod",
  "Kaki tiga",
  "Trépied",
  "Trípode"
 ],
 "cawan timbang": [
  "contain",
  "Weighing dish",
  "Piring timbang",
  "Coupelle de pesée",
  "Cápsula de pesada"
 ],
 "sumbat karet": [
  "closure",
  "Rubber stopper",
  "Penyumbat getah",
  "Bouchon en caoutchouc",
  "Tapón de goma"
 ],
 "pompa vakum": [
  "flow",
  "Vacuum pump",
  "Pam vakum",
  "Pompe à vide",
  "Bomba de vacío"
 ],
 "pelat sumur": [
  "contain",
  "Well plate",
  "Plat telaga",
  "Plaque à puits",
  "Placa de pocillos"
 ],
 "pipet ukur": [
  "flow",
  "Graduated pipette",
  "Pipet bersenggat",
  "Pipette graduée",
  "Pipeta graduada"
 ],
 "kertas saring": [
  "filter",
  "Filter paper",
  "Kertas turas",
  "Papier filtre",
  "Papel de filtro"
 ],
 "tutup ulir": [
  "closure",
  "Screw cap",
  "Penutup skru",
  "Bouchon à vis",
  "Tapón de rosca"
 ],
 "catu daya": [
  "electric",
  "Power supply",
  "Bekalan kuasa",
  "Alimentation électrique",
  "Fuente de alimentación"
 ],
 "rak penyimpanan": [
  "support",
  "Storage rack",
  "Rak penyimpanan",
  "Rayonnage",
  "Estantería"
 ],
 "tabung reaksi": [
  "contain",
  "Test tube",
  "Tabung uji",
  "Tube à essai",
  "Tubo de ensayo"
 ],
 "corong pisah": [
  "flow",
  "Separating funnel",
  "Corong pemisah",
  "Ampoule à décanter",
  "Embudo de decantación"
 ],
 "jas lab": [
  "wear",
  "Laboratory coat",
  "Kot makmal",
  "Blouse de laboratoire",
  "Bata de laboratorio"
 ],
 "kacamata": [
  "wear",
  "Eyewear",
  "Cermin mata",
  "Lunettes",
  "Gafas"
 ],
 "termometer": [
  "meter",
  "Thermometer",
  "Termometer",
  "Thermomètre",
  "Termómetro"
 ],
 "termokopel": [
  "meter",
  "Thermocouple",
  "Termogandingan",
  "Thermocouple",
  "Termopar"
 ],
 "homogenizer": [
  "mix",
  "Homogenizer",
  "Penghomogen",
  "Homogénéisateur",
  "Homogeneizador"
 ],
 "spatula": [
  "tool",
  "Spatula",
  "Spatula",
  "Spatule",
  "Espátula"
 ],
 "mikroplat": [
  "contain",
  "Microplate",
  "Mikroplat",
  "Microplaque",
  "Microplaca"
 ],
 "fotometer": [
  "meter",
  "Photometer",
  "Fotometer",
  "Photomètre",
  "Fotómetro"
 ]
};
const families = {
 "contain": [
  "Wadah",
  "Container",
  "Bekas",
  "Récipient",
  "Recipiente"
 ],
 "support": [
  "Penyangga",
  "Support",
  "Penyokong",
  "Support",
  "Soporte"
 ],
 "closure": [
  "Penutup",
  "Closure",
  "Penutup",
  "Fermeture",
  "Cierre"
 ],
 "flow": [
  "Komponen aliran",
  "Fluid-path component",
  "Komponen aliran",
  "Composant de circuit fluidique",
  "Componente de circuito de fluidos"
 ],
 "filter": [
  "Komponen penyaringan",
  "Filtration component",
  "Komponen penurasan",
  "Composant de filtration",
  "Componente de filtración"
 ],
 "meter": [
  "Peralatan pengukuran",
  "Measurement equipment",
  "Peralatan pengukuran",
  "Matériel de mesure",
  "Equipo de medición"
 ],
 "thermal": [
  "Peralatan terkait suhu",
  "Temperature-related equipment",
  "Peralatan berkaitan suhu",
  "Matériel thermique",
  "Equipo térmico"
 ],
 "mix": [
  "Peralatan pencampuran",
  "Mixing equipment",
  "Peralatan pencampuran",
  "Matériel de mélange",
  "Equipo de mezcla"
 ],
 "optic": [
  "Peralatan optik",
  "Optical equipment",
  "Peralatan optik",
  "Matériel optique",
  "Equipo óptico"
 ],
 "wear": [
  "Perlengkapan pakai",
  "Wearable item",
  "Kelengkapan untuk dipakai",
  "Article à porter",
  "Artículo para uso personal"
 ],
 "electric": [
  "Komponen listrik",
  "Electrical component",
  "Komponen elektrik",
  "Composant électrique",
  "Componente eléctrico"
 ],
 "tool": [
  "Perkakas",
  "Hand tool",
  "Perkakas tangan",
  "Outil à main",
  "Herramienta manual"
 ],
 "surface": [
  "Bahan atau komponen lembaran",
  "Sheet or surface component",
  "Bahan atau komponen kepingan",
  "Matériau en feuille ou élément de surface",
  "Material en lámina o componente de superficie"
 ],
 "mechanic": [
  "Komponen mekanis",
  "Mechanical component",
  "Komponen mekanikal",
  "Composant mécanique",
  "Componente mecánico"
 ],
 "general": [
  "Perlengkapan laboratorium",
  "Laboratory item",
  "Kelengkapan makmal",
  "Article de laboratoire",
  "Artículo de laboratorio"
 ]
};
const profiles = {
 "contain": [
  "Bentuk bagian dalam menentukan cara benda ini menampung isi. Bibir, leher dan alas membantu membedakan wadah yang tampak serupa dari luar. Ukuran bukaan juga dapat berbeda pada dua wadah dengan kapasitas nominal yang sama. Kapasitas total, kapasitas kerja dan volume yang ditunjukkan garis ukur menjelaskan tiga hal berbeda; masing-masing memerlukan nilai tersendiri.",
  "The vessel's interior determines the space available for its contents. Its rim, neck and base help distinguish containers that look alike in a front view. Two vessels with the same nominal capacity can have different openings. Total capacity, working volume and the value at a graduation mark describe different quantities, so each calls for its own specification.",
  "Bentuk bahagian dalam menentukan ruang untuk kandungan. Bibir, leher dan tapak membezakan bekas yang kelihatan serupa dari hadapan. Dua bekas dengan kapasiti nominal yang sama boleh mempunyai bukaan berlainan. Kapasiti penuh, isi padu kerja dan nilai pada tanda senggatan membawa maksud berbeza serta memerlukan angka tersendiri.",
  "La forme intérieure détermine la place disponible pour le contenu. Le bord, le col et le fond permettent de distinguer des récipients semblables vus de face. À capacité nominale égale, deux ouvertures peuvent avoir des dimensions différentes. La capacité totale, le volume utile et la valeur d’une graduation désignent trois grandeurs distinctes qui demandent chacune une indication propre.",
  "La forma interior determina el espacio disponible para el contenido. El borde, el cuello y la base permiten distinguir recipientes parecidos de frente. Dos modelos con la misma capacidad nominal pueden tener aberturas diferentes. La capacidad total, el volumen útil y el valor de una marca de graduación describen tres magnitudes distintas, cada una con su propia especificación."
 ],
 "support": [
  "Bagian penopang menghubungkan benda yang ditopang dengan alas atau titik pemasangan. Lebar permukaan kontak, jarak antardudukan dan ruang bebas di sekeliling memengaruhi kecocokan fisik. Lebar luar yang sama dapat menyembunyikan pola dudukan yang berbeda. Foto memperlihatkan susunan tersebut dari satu arah, sedangkan gambar berdimensi menetapkan jarak antartitik dan tinggi efektif.",
  "The support forms the physical interface between an item and its base or mounting point. Contact width, spacing between positions and clearance around them affect fit. Two supports of equal external width can have different mounting patterns. A photograph shows the layout from one angle; a dimensioned drawing gives the spacing and effective height.",
  "Bahagian penyokong menjadi perantara antara objek dengan tapak atau titik pemasangannya. Lebar sentuhan, jarak antara kedudukan dan ruang di sekeliling menentukan kesesuaian fizikal. Dua penyokong yang sama lebar boleh mempunyai corak pemasangan berbeza. Foto menunjukkan susunannya dari satu sudut, manakala lukisan berdimensi memberikan jarak dan ketinggian sebenar.",
  "Le support relie l’objet à sa base ou à son point de fixation. La largeur de contact, l’espacement et le dégagement disponible influent sur l’ajustement. Deux supports de même largeur extérieure peuvent présenter des implantations différentes. La photographie montre la disposition sous un angle, tandis que le dessin coté indique l’entraxe et la hauteur utile.",
  "El soporte une el objeto con su base o punto de fijación. El ancho de contacto, la distancia entre posiciones y el espacio libre alrededor afectan al ajuste. Dos soportes igual de anchos pueden tener patrones de montaje distintos. La fotografía muestra la disposición desde un ángulo, mientras que el plano acotado indica la separación y la altura útil."
 ],
 "closure": [
  "Bidang kontak pada penutup mengikuti bentuk pasangannya. Diameter luar saja belum menentukan apakah dua penutup dapat saling menggantikan karena letak bibir, kedalaman dudukan dan jenis sambungan juga berperan. Penampilan rapat dalam ilustrasi menunjukkan posisi relatif bagian-bagian tersebut. Nilai kekedapan atau ketahanan tekanan memerlukan spesifikasi terpisah untuk pasangan yang tepat.",
  "A closure meets a corresponding seat or opening. External diameter alone does not establish interchangeability because the lip, seating depth and connection type also matter. A close fit in an illustration shows the relative position of the parts. A claim about leakage or pressure resistance requires a separate specification for the particular closure and its counterpart.",
  "Penutup bersentuhan dengan dudukan atau bukaan pasangannya. Diameter luar sahaja belum menentukan keserasian kerana bibir, kedalaman dudukan dan jenis sambungan turut mempengaruhinya. Kedudukan yang rapat dalam ilustrasi menunjukkan hubungan fizikal antara bahagian. Nilai kekedapan atau ketahanan tekanan memerlukan spesifikasi bagi pasangan yang tepat.",
  "Une fermeture prend appui sur une portée ou une ouverture correspondante. Le diamètre extérieur seul ne démontre pas l’interchangeabilité, car la lèvre, la profondeur d’appui et le type de raccord comptent aussi. L’illustration montre la position relative des pièces. Une valeur d’étanchéité ou de tenue en pression exige une spécification propre à la fermeture et à sa contrepartie.",
  "El cierre se apoya en un asiento o una abertura correspondiente. El diámetro exterior por sí solo no demuestra que dos piezas sean intercambiables, pues también cuentan el reborde, la profundidad del asiento y el tipo de conexión. La ilustración muestra la posición relativa de las piezas. La estanqueidad y la resistencia a la presión requieren especificaciones para la combinación concreta."
 ],
 "flow": [
  "Pada komponen aliran, jalur di bagian dalam dan ujung sambungan menjelaskan hal yang berbeda. Diameter luar membantu mengidentifikasi bentuk, tetapi diameter dalam menentukan luas lintasan yang tersedia. Sambungan yang tampak serupa juga dapat memiliki ulir atau dudukan yang berlainan. Laju alir, volume takaran atau batas tekanan hanya berlaku bila pabrikan mencantumkan nilainya untuk konfigurasi itu.",
  "For fluid-path components, the internal passage and the end connection describe different features. Outer diameter helps identify the shape, while inner diameter defines the available passage area. Similar-looking ends can use different threads or seats. A flow rate, a delivered volume or a pressure limit applies only when the manufacturer specifies it for that particular configuration.",
  "Bagi komponen aliran, laluan di dalam dan hujung sambungan menerangkan dua ciri berlainan. Diameter luar membantu mengenal bentuk, manakala diameter dalam menentukan luas laluan. Sambungan yang serupa boleh menggunakan ulir atau dudukan berlainan. Kadar alir, isi padu penghantaran atau had tekanan bergantung pada nilai yang pengilang nyatakan bagi konfigurasi tersebut.",
  "Dans un composant fluidique, le passage intérieur et le raccord terminal décrivent deux caractéristiques distinctes. Le diamètre extérieur aide à reconnaître la forme, tandis que le diamètre intérieur détermine la section de passage. Des raccords visuellement proches peuvent avoir des filetages différents. Le débit, le volume délivré ou la limite de pression dépendent de la configuration spécifiée par le fabricant.",
  "En un componente de circulación de fluidos, el paso interior y la conexión terminal describen características distintas. El diámetro exterior ayuda a reconocer la forma, mientras que el interior determina la sección de paso. Dos extremos de aspecto similar pueden tener roscas diferentes. Un caudal, un volumen dispensado o un límite de presión solo se aplican a la configuración que especifica el fabricante."
 ],
 "filter": [
  "Dalam kelompok penyaringan, media, rumah dan penyangga memiliki peran berlainan meskipun semuanya dapat mengikuti bentuk cakram atau tabung. Ukuran fisik komponen menentukan dudukannya. Ukuran pori atau bukaan efektif merupakan karakteristik lain yang perlu nilai dan satuan tersendiri. Warna atau pola yang tampak pada gambar tidak mengidentifikasi kelas penyaringan.",
  "In filtration, the medium, its housing and its support have different roles even when all three share a disc or cylindrical outline. The physical size of a component determines how it sits in its holder. Pore size or effective aperture is a separate property with its own unit and value. Colour and visible surface pattern do not identify a filtration grade.",
  "Dalam penurasan, medium, perumah dan penyokong mempunyai fungsi berlainan walaupun semuanya mungkin berbentuk cakera atau silinder. Saiz luaran menentukan kedudukan komponen dalam pemegang. Saiz liang atau bukaan berkesan memerlukan nilai dan unit tersendiri. Warna dan corak permukaan pada gambar tidak menentukan gred penurasan.",
  "En filtration, le milieu filtrant, son boîtier et son support remplissent des fonctions distinctes même s’ils ont tous une forme cylindrique ou circulaire. La dimension extérieure détermine l’ajustement au support. La taille des pores ou l’ouverture effective demande sa propre valeur et son unité. La couleur et le motif de surface ne permettent pas d’attribuer un grade de filtration.",
  "En filtración, el medio filtrante, su carcasa y su soporte cumplen funciones distintas aunque compartan un contorno circular o cilíndrico. Las dimensiones externas determinan el ajuste al alojamiento. El tamaño de poro o la abertura efectiva constituyen una propiedad aparte, con su valor y unidad. El color y el dibujo de la superficie no identifican un grado de filtración."
 ],
 "meter": [
  "Dalam pengukuran, besaran yang diamati, satuannya, rentang dan resolusi mempunyai arti masing-masing. Tampilan digital atau adanya skala hanya membantu mengenali cara membaca hasil. Jumlah digit, jarak tanda dan bentuk sensor belum menetapkan ketelitian, status kalibrasi atau ketidakpastian pengukuran. Data itu mengikuti model beserta konfigurasi yang tercantum dalam lembar teknisnya.",
  "In measurement, the quantity, its unit, the range and the resolution each have a distinct meaning. A digital display or a graduated scale helps identify how a result is read. The number of digits, spacing between marks or shape of a sensor does not establish accuracy, calibration status or measurement uncertainty. Those data belong to a particular model and configuration.",
  "Dalam pengukuran, kuantiti, unit, julat dan resolusi membawa makna masing-masing. Paparan digital atau skala bersenggat mengenal pasti cara membaca hasil. Bilangan digit, jarak antara tanda atau bentuk penderia tidak menentukan kejituan, status penentukuran atau ketidakpastian pengukuran. Data tersebut merujuk model dan konfigurasi tertentu dalam helaian teknikalnya.",
  "En métrologie, la grandeur, son unité, l’étendue et la résolution ont chacune un sens distinct. Un afficheur ou une échelle graduée indique le mode de lecture. Le nombre de chiffres, l’espacement des traits ou la forme du capteur ne caractérisent pas l’exactitude, l’état d’étalonnage ou l’incertitude. Ces données correspondent à un modèle précis dans une configuration donnée.",
  "En medición, la magnitud, la unidad, el intervalo y la resolución tienen significados distintos. Una pantalla o una escala graduada indica el modo de lectura. El número de dígitos, la separación entre marcas o la forma del sensor no determinan la exactitud, el estado de calibración ni la incertidumbre. Estos datos corresponden al modelo y la configuración que identifica su ficha técnica."
 ],
 "thermal": [
  "Peralatan terkait suhu dapat memindahkan panas, menampung benda selama perubahan suhu atau menjadi bagian dari rakitan termal. Bentuk permukaan kontak membedakan berbagai konfigurasi. Suhu permukaan, suhu isi dan angka setelan menyatakan besaran yang berlainan. Luas area kerja dan batas suhu juga memerlukan angka dari model yang tepat; keduanya tidak dapat dihitung dari jumlah tombol atau warna bahan.",
  "Temperature-related equipment may transfer heat, hold an object during a temperature change or form part of a thermal assembly. The contact surface helps distinguish configurations. Surface temperature, content temperature and a controller setting represent different quantities. The working area and temperature limits need model-specific values; neither follows from the number of controls or the colour of a surface.",
  "Peralatan berkaitan suhu boleh memindahkan haba, memegang objek sewaktu perubahan suhu atau menjadi sebahagian daripada pemasangan terma. Permukaan sentuhan membezakan konfigurasi. Suhu permukaan, suhu kandungan dan nilai tetapan membawa maksud berlainan. Luas kerja dan had suhu memerlukan nilai bagi model tepat; bilangan tombol atau warna permukaan tidak menentukan kedua-duanya.",
  "Le matériel thermique peut transférer de la chaleur, maintenir un objet pendant une variation de température ou appartenir à un ensemble plus vaste. La surface de contact distingue les configurations. La température de surface, celle du contenu et la consigne désignent des grandeurs différentes. La zone utile et les limites thermiques demandent des valeurs propres au modèle, indépendamment de l’aspect des commandes.",
  "El material térmico puede transferir calor, sostener un objeto durante un cambio de temperatura o formar parte de un conjunto. La superficie de contacto distingue configuraciones. La temperatura de la superficie, la del contenido y la consigna designan magnitudes diferentes. El área útil y los límites térmicos requieren valores propios del modelo y no se pueden deducir del número de mandos ni del color."
 ],
 "mix": [
  "Bagian yang bergerak, bagian yang memegang wadah dan penggerak menunjukkan bagian berbeda dari sebuah sistem pencampuran. Bentuk kepala atau dudukan membantu membedakan varian yang menggunakan prinsip gerak serupa. Kecepatan, lintasan atau kapasitas yang sesuai bergantung pada rakitan lengkap. Gambar satu bagian tidak menentukan nilai tersebut ataupun memastikan bahwa penggerak termasuk dalam kemasan.",
  "The moving element, the vessel holder and the drive play different roles in a mixing system. The head or mounting shape helps distinguish variants that share a motion principle. Speed, travel and capacity depend on the complete assembly. An image of one component establishes none of these values, and does not establish whether the drive comes with that component.",
  "Elemen bergerak, pemegang bekas dan pemacu mempunyai peranan berbeza dalam sistem pencampuran. Bentuk kepala atau dudukan membezakan varian yang menggunakan prinsip gerakan serupa. Kelajuan, jarak gerakan dan kapasiti bergantung pada pemasangan lengkap. Gambar satu komponen tidak menetapkan nilai itu atau mengesahkan bahawa pembungkusan turut mengandungi pemacu.",
  "L’élément mobile, le porte-récipient et l’entraînement jouent des rôles différents dans un système de mélange. La forme de la tête ou de la fixation distingue des variantes qui partagent un principe de mouvement. Vitesse, course et capacité dépendent de l’ensemble complet. L’image d’une seule pièce ne donne pas ces valeurs et ne confirme pas la présence de l’entraînement dans le conditionnement.",
  "El elemento móvil, el soporte del recipiente y el accionamiento cumplen funciones distintas en un sistema de mezcla. La forma del cabezal o del montaje distingue variantes con el mismo principio de movimiento. La velocidad, el recorrido y la capacidad dependen del conjunto completo. La imagen de una pieza no establece esos valores ni confirma que el accionamiento forme parte de la presentación."
 ],
 "optic": [
  "Dalam sebuah sistem optik, jalur cahaya menghubungkan objek, permukaan optik dan posisi pengamatan. Bentuk bingkai serta cara komponen duduk pada pasangannya membantu mengenali model. Ukuran bidang pandang, jarak kerja dan pembesaran merupakan data yang berbeda. Sebuah tampilan bening atau tepi lensa yang melengkung tidak menetapkan nilai untuk ketiganya.",
  "In an optical system, the light path links the object, the optical surfaces and the viewing position. The frame and the way the component meets its holder help identify the model. Field of view, working distance and magnification are distinct properties. A transparent surface or a curved lens edge does not supply a value for any of them.",
  "Dalam sistem optik, laluan cahaya menghubungkan objek, permukaan optik dan kedudukan pemerhatian. Bingkai serta padanan komponen dengan pemegang membantu mengenal pasti model. Medan pandangan, jarak kerja dan pembesaran ialah sifat yang berbeza. Permukaan lutsinar atau pinggir kanta yang melengkung tidak memberikan nilai bagi sifat tersebut.",
  "Dans un système optique, le trajet lumineux relie l’objet, les surfaces optiques et la position d’observation. La monture et la manière dont la pièce s’y insère aident à identifier le modèle. Le champ de vision, la distance de travail et le grossissement décrivent des propriétés distinctes. Une surface transparente ou un bord de lentille courbe ne suffit pas à les quantifier.",
  "En un sistema óptico, el trayecto de la luz une el objeto, las superficies ópticas y la posición de observación. La montura y el ajuste con el soporte ayudan a identificar el modelo. El campo de visión, la distancia de trabajo y el aumento describen propiedades distintas. Una superficie transparente o el borde curvo de una lente no permiten cuantificarlas."
 ],
 "wear": [
  "Untuk barang yang dipakai atau menjadi lapisan luar, bentuk bukaan, tepi dan bagian yang menutupi permukaan membedakan satu varian dari varian lain. Ukuran nominal dan ukuran bagian yang benar-benar tertutup merupakan dua hal yang berbeda. Tekstur atau warna pada ilustrasi hanya membantu identifikasi visual. Kelas perlindungan, bila ada, memerlukan keterangan khusus untuk model tersebut.",
  "For a wearable item or an outer covering, the opening, edge and area covered help distinguish one variant from another. Nominal size and actual coverage are different dimensions. Texture and colour in the illustration are visual identifiers only. A protection class, if applicable, requires an explicit model-specific statement.",
  "Bagi barang yang dipakai atau lapisan luar, bentuk bukaan, tepi dan kawasan litupan membezakan varian. Saiz nominal dan ukuran kawasan yang dilitupi ialah dua perkara berlainan. Tekstur serta warna dalam ilustrasi hanya membantu pengecaman visual. Kelas perlindungan, jika berkenaan, memerlukan kenyataan khusus bagi model tersebut.",
  "Pour un article à porter ou une enveloppe externe, l’ouverture, le bord et la zone couverte distinguent les variantes. La taille nominale et la surface réellement couverte sont deux informations différentes. La texture et la couleur de l’illustration servent au repérage visuel. Une classe de protection éventuelle exige une indication explicite propre au modèle.",
  "En un artículo que se lleva puesto o en una funda externa, la abertura, el borde y la zona cubierta distinguen variantes. La talla nominal y la cobertura real describen dimensiones diferentes. La textura y el color de la ilustración solo sirven como referencias visuales. Una clase de protección, si corresponde, exige una indicación explícita del modelo."
 ],
 "electric": [
  "Komponen listrik memiliki identitas mekanis dan identitas kelistrikan. Bentuk konektor, posisi kontak dan penempatan komponen membantu mengenali bentuk fisik. Tegangan, arus dan jenis sinyal membutuhkan keterangan terpisah. Dua komponen yang memiliki bentuk muka serupa dapat memakai spesifikasi berbeda, sehingga foto tidak memberikan dasar untuk menyatakan keduanya dapat dipertukarkan.",
  "An electrical component has both a mechanical identity and an electrical specification. Connector shape, contact position and arrangement help identify the physical form. Voltage, current and signal type need separate information. Two components with similar faces can have different ratings, so a photograph cannot establish interchangeability.",
  "Komponen elektrik mempunyai identiti mekanikal serta spesifikasi elektrik. Bentuk penyambung, kedudukan sesentuh dan susunan bahagian membantu pengecaman fizikal. Voltan, arus dan jenis isyarat memerlukan maklumat berasingan. Dua komponen yang serupa rupa boleh mempunyai kadaran berlainan, maka foto tidak dapat mengesahkan kesalingbolehtukaran.",
  "Un composant électrique possède une identité mécanique et une spécification électrique. La forme du connecteur, la position des contacts et la disposition des pièces aident à reconnaître son aspect matériel. Tension, courant et type de signal demandent des indications distinctes. Des éléments de même apparence peuvent avoir des caractéristiques différentes.",
  "Un componente eléctrico tiene una identidad mecánica y una especificación eléctrica. La forma del conector, la posición de los contactos y la disposición ayudan a reconocer su configuración física. La tensión, la corriente y el tipo de señal requieren datos separados. Dos componentes de aspecto similar pueden tener valores distintos, por lo que una imagen no prueba la intercambiabilidad."
 ],
 "tool": [
  "Bentuk ujung kerja menentukan bagian objek yang dapat disentuh atau dijangkau sebuah perkakas. Panjang total, lebar ujung dan panjang efektif menjelaskan dimensi yang berbeda. Pegangan pada ilustrasi membantu mengenali orientasi perkakas, tetapi sudut pandang dapat membuat panjangnya tampak lebih pendek. Perbandingan antarmodel perlu menggunakan dimensi yang mengacu pada titik ukur yang sama.",
  "The shape of a tool's working end determines which part of an object it can reach or contact. Overall length, tip width and effective reach are different dimensions. A handle in an illustration helps show orientation, but perspective can shorten its apparent length. Comparisons between models require dimensions measured between the same reference points.",
  "Bentuk hujung kerja menentukan bahagian objek yang dapat dicapai atau disentuh oleh perkakas. Panjang keseluruhan, lebar hujung dan jangkauan berkesan ialah ukuran berlainan. Pemegang dalam ilustrasi menunjukkan orientasi tetapi perspektif boleh menyingkatkan panjang yang kelihatan. Perbandingan antara model memerlukan ukuran daripada titik rujukan yang sama.",
  "La forme de l’extrémité active d’un outil détermine les parties de l’objet qu’il peut atteindre ou toucher. La longueur totale, la largeur de pointe et la portée utile sont des dimensions différentes. La poignée aide à situer l’orientation, mais la perspective raccourcit parfois la longueur apparente. Une comparaison réclame des dimensions mesurées entre les mêmes repères.",
  "La forma del extremo de trabajo determina qué parte de un objeto puede alcanzar o tocar una herramienta. La longitud total, el ancho de la punta y el alcance útil son dimensiones distintas. El mango orienta al lector en la imagen, aunque la perspectiva puede acortar su longitud aparente. La comparación entre modelos requiere dimensiones con los mismos puntos de referencia."
 ],
 "surface": [
  "Pada komponen berbentuk lembaran, dimensi bidang dan ketebalan menjelaskan ukuran yang berlainan. Tekstur muka, bentuk tepi dan pola pada permukaan membantu membedakan varian, terutama bila bentuk luarnya sama. Potongan yang tampak di foto juga belum menunjukkan panjang satu gulung atau jumlah lembar dalam satu kemasan. Nilai tersebut mengikuti satuan kemasan untuk referensi yang tepat.",
  "For sheet and surface components, in-plane dimensions and thickness describe different measurements. Face texture, edge form and surface pattern help distinguish variants with similar outlines. A piece in an illustration does not establish the length of a roll or the number of sheets per pack. These values belong to the package specification for the individual reference.",
  "Bagi komponen kepingan, ukuran permukaan dan ketebalan menerangkan dimensi berlainan. Tekstur muka, bentuk tepi dan corak permukaan membezakan varian yang serupa garis luarnya. Sekeping bahan dalam ilustrasi tidak menetapkan panjang segulung atau bilangan kepingan sebungkus. Nilai tersebut bergantung pada spesifikasi pembungkusan bagi rujukan berkenaan.",
  "Pour les articles en feuille, les dimensions dans le plan et l’épaisseur décrivent des mesures différentes. Texture de face, forme du bord et motif de surface distinguent des variantes au contour similaire. Un fragment figuré ne donne pas la longueur du rouleau ni le nombre de feuilles par emballage. Ces valeurs relèvent du conditionnement de la référence précise.",
  "En componentes en lámina, las dimensiones en el plano y el espesor son medidas distintas. La textura, la forma del borde y el patrón superficial distinguen variantes con contornos parecidos. Un fragmento en la ilustración no establece la longitud de un rollo ni las hojas por envase. Esos valores corresponden a la presentación de la referencia concreta."
 ],
 "mechanic": [
  "Pada komponen mekanis, bentuk badan dan bagian yang bersentuhan dengan pasangannya perlu dibaca secara terpisah. Komponen yang tampak sama besar dapat berbeda pada diameter lubang, panjang efektif atau posisi bidang kontak. Ciri ini membantu membedakan suatu bagian dari rakitan tempatnya digunakan. Dimensi nominal dan toleransi memerlukan keterangan model, bukan perkiraan dari perspektif gambar.",
  "For a mechanical component, body shape and the mating surfaces describe different features. Parts of similar overall size can differ in bore diameter, effective length or contact position. Those features help distinguish one component from the assembly in which it belongs. Nominal dimensions and tolerances require model data rather than an estimate from image perspective.",
  "Bagi komponen mekanikal, bentuk badan dan permukaan yang bertemu pasangannya menerangkan ciri berlainan. Bahagian yang sama besar boleh berbeza pada diameter lubang, panjang berkesan atau kedudukan sentuhan. Ciri ini membantu membezakan sesuatu komponen daripada pemasangan lengkap. Dimensi nominal dan toleransi memerlukan data model, bukan anggaran daripada perspektif gambar.",
  "Pour un composant mécanique, la forme du corps et les surfaces en contact avec la pièce associée se décrivent séparément. Des éléments de taille voisine peuvent différer par l’alésage, la longueur utile ou la position de l’appui. Ces critères distinguent une pièce de l’ensemble auquel elle appartient. Cotes nominales et tolérances nécessitent des données propres au modèle.",
  "En un componente mecánico, la forma del cuerpo y las superficies de unión describen características diferentes. Piezas de tamaño parecido pueden variar en el diámetro interior, la longitud útil o el punto de apoyo. Estos rasgos distinguen una pieza del conjunto al que pertenece. Las dimensiones nominales y las tolerancias requieren datos del modelo y no una estimación visual."
 ],
 "general": [
  "Perlengkapan ini memiliki identitas tersendiri dalam daftar laboratorium. Nama lengkapnya membedakan jenis barang, bagian pengganti dan varian yang secara visual berdekatan. Saat satu gambar memperlihatkan beberapa bagian, susunan itu menjelaskan hubungannya dalam tampilan, tetapi belum menetapkan daftar isi kemasan. Nomor model dan rincian komponennya menentukan apa yang termasuk dalam satu unit.",
  "This item has its own identity in the laboratory inventory. The full designation helps distinguish an instrument, a replacement component and a visually related variant. When several parts appear together, their arrangement explains the view without defining package contents. The model reference and its component list determine what belongs to one supplied unit.",
  "Kelengkapan ini mempunyai identiti tersendiri dalam senarai makmal. Nama penuhnya membantu membezakan alat, komponen ganti dan varian yang hampir serupa. Apabila sebuah gambar memaparkan beberapa bahagian, susunan itu menerangkan rupa bentuk tetapi tidak menentukan isi pembungkusan. Nombor model dan senarai komponennya menentukan perkara yang termasuk dalam satu unit.",
  "Cet article possède sa propre identité dans l’inventaire du laboratoire. La désignation complète distingue un instrument, une pièce de rechange et une variante voisine. Lorsque plusieurs éléments apparaissent ensemble, leur disposition explique la vue mais ne définit pas le contenu du conditionnement. La référence du modèle et sa nomenclature précisent la composition d’une unité.",
  "Este artículo tiene su propia identidad en el inventario de laboratorio. La denominación completa distingue un instrumento, un repuesto y una variante de aspecto próximo. Si aparecen varias piezas juntas, su disposición describe la vista sin definir el contenido del envase. La referencia del modelo y la lista de componentes determinan qué incluye una unidad."
 ]
};
const categories = {
 "Perlengkapan Laboratorium Penelitian": [
  "Perlengkapan Laboratorium Penelitian",
  "Research laboratory supplies",
  "Kelengkapan makmal penyelidikan",
  "Fournitures de laboratoire de recherche",
  "Material de laboratorio de investigación"
 ],
 "Alat Gelas, Resin, Wadah Logam": [
  "Alat Gelas, Resin, Wadah Logam",
  "Glassware, resinware and metal containers",
  "Peralatan kaca, resin dan bekas logam",
  "Verrerie, matériel en résine et récipients métalliques",
  "Material de vidrio, resina y recipientes metálicos"
 ],
 "Penyimpanan, Peralatan, Fasilitas Laboratorium": [
  "Penyimpanan, Peralatan, Fasilitas Laboratorium",
  "Storage, equipment and laboratory facilities",
  "Penyimpanan, peralatan dan kemudahan makmal",
  "Rangement, équipement et installations de laboratoire",
  "Almacenamiento, equipos e instalaciones de laboratorio"
 ],
 "Pengaduk, Penghancur, Pencampur": [
  "Pengaduk, Penghancur, Pencampur",
  "Stirring, grinding and mixing",
  "Pengacauan, pengisaran dan pencampuran",
  "Agitation, broyage et mélange",
  "Agitación, trituración y mezcla"
 ],
 "Alat Ukur, Dispenser Pipet, Suntikan": [
  "Alat Ukur, Dispenser Pipet, Suntikan",
  "Measuring equipment, pipette dispensers and syringes",
  "Alat ukur, pendispens pipet dan picagari",
  "Instruments de mesure, distributeurs de pipettes et seringues",
  "Instrumentos de medida, dispensadores de pipetas y jeringas"
 ],
 "Fraksinasi, Separasi, Ekstraksi, Filtrasi": [
  "Fraksinasi, Separasi, Ekstraksi, Filtrasi",
  "Fractionation, separation, extraction and filtration",
  "Pemeringkatan, pemisahan, pengekstrakan dan penurasan",
  "Fractionnement, séparation, extraction et filtration",
  "Fraccionamiento, separación, extracción y filtración"
 ],
 "Pemanas, Pendingin, Kotak Pendingin": [
  "Pemanas, Pendingin, Kotak Pendingin",
  "Heating, cooling and insulated boxes",
  "Pemanasan, penyejukan dan kotak berpenebat",
  "Chauffage, refroidissement et glacières",
  "Calefacción, refrigeración y cajas isotérmicas"
 ],
 "Bioteknologi": [
  "Bioteknologi",
  "Biotechnology",
  "Bioteknologi",
  "Biotechnologie",
  "Biotecnología"
 ],
 "Meja, Lemari Area Bersih": [
  "Meja, Lemari Area Bersih",
  "Tables and cabinets for clean areas",
  "Meja dan kabinet untuk kawasan bersih",
  "Tables et armoires pour zones propres",
  "Mesas y armarios para zonas limpias"
 ],
 "Peralatan Analisa Lingkungan": [
  "Peralatan Analisa Lingkungan",
  "Environmental analysis equipment",
  "Peralatan analisis alam sekitar",
  "Matériel d’analyse environnementale",
  "Equipos de análisis ambiental"
 ],
 "Uji Air, Tanah": [
  "Uji Air, Tanah",
  "Water and soil testing",
  "Pengujian air dan tanah",
  "Analyse de l’eau et des sols",
  "Análisis de aguas y suelos"
 ],
 "Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan": [
  "Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan",
  "Cleaning, sterilization, sanitation and waste disposal",
  "Pembersihan, pensterilan, sanitasi dan pelupusan sisa",
  "Nettoyage, stérilisation, assainissement et élimination des déchets",
  "Limpieza, esterilización, saneamiento y eliminación de residuos"
 ],
 "Pemurnian Air, Produk Terkait": [
  "Pemurnian Air, Produk Terkait",
  "Water purification and related products",
  "Penulenan air dan produk berkaitan",
  "Purification de l’eau et produits associés",
  "Purificación de agua y productos relacionados"
 ],
 "Alat dan Perlengkapan Laboratorium": [
  "Alat dan Perlengkapan Laboratorium",
  "Laboratory instruments and supplies",
  "Peralatan dan kelengkapan makmal",
  "Instruments et fournitures de laboratoire",
  "Instrumentos y suministros de laboratorio"
 ]
};
const traits = [
 [
  "bening transparan",
  "bening",
  "transparent",
  "lutsinar",
  "transparent",
  "transparente"
 ],
 [
  "translusen",
  "translusen",
  "translucent",
  "lut cahaya",
  "translucide",
  "translúcido"
 ],
 [
  "hitam",
  "hitam",
  "black",
  "hitam",
  "noir",
  "negro"
 ],
 [
  "putih",
  "putih",
  "white",
  "putih",
  "blanc",
  "blanco"
 ],
 [
  "biru",
  "biru",
  "blue",
  "biru",
  "bleu",
  "azul"
 ],
 [
  "merah",
  "merah",
  "red",
  "merah",
  "rouge",
  "rojo"
 ],
 [
  "hijau",
  "hijau",
  "green",
  "hijau",
  "vert",
  "verde"
 ],
 [
  "ungu",
  "ungu",
  "purple",
  "ungu",
  "violet",
  "violeta"
 ],
 [
  "krem",
  "krem",
  "cream",
  "krim",
  "crème",
  "crema"
 ],
 [
  "oranye jingga",
  "jingga",
  "orange",
  "jingga",
  "orange",
  "naranja"
 ],
 [
  "kuning",
  "kuning",
  "yellow",
  "kuning",
  "jaune",
  "amarillo"
 ],
 [
  "cokelat coklat",
  "cokelat",
  "brown",
  "coklat",
  "brun",
  "marrón"
 ],
 [
  "abu-abu kelabu abu",
  "abu-abu",
  "grey",
  "kelabu",
  "gris",
  "gris"
 ],
 [
  "gelap",
  "gelap",
  "dark",
  "gelap",
  "foncé",
  "oscuro"
 ],
 [
  "mengilap mengkilap berkilau",
  "permukaan mengilap",
  "glossy surface",
  "permukaan berkilat",
  "surface brillante",
  "superficie brillante"
 ],
 [
  "spiral",
  "spiral",
  "spiral",
  "lingkaran berpilin",
  "spirale",
  "espiral"
 ],
 [
  "persegi panjang",
  "persegi panjang",
  "rectangle",
  "segi empat tepat",
  "rectangle",
  "rectángulo"
 ],
 [
  "persegi",
  "persegi",
  "quadrilateral outline",
  "bentuk segi empat",
  "contour quadrangulaire",
  "contorno cuadrangular"
 ],
 [
  "bundar bulat",
  "bentuk bulat",
  "round profile",
  "bentuk bulat",
  "profil rond",
  "perfil redondo"
 ],
 [
  "silinder silindris",
  "bentuk silinder",
  "cylinder",
  "bentuk silinder",
  "cylindre",
  "cilindro"
 ],
 [
  "oval lonjong",
  "bentuk oval",
  "oval profile",
  "bentuk bujur",
  "profil ovale",
  "perfil ovalado"
 ],
 [
  "kerucut konis",
  "bentuk kerucut",
  "conical profile",
  "bentuk kon",
  "profil conique",
  "perfil cónico"
 ],
 [
  "beralur alur",
  "alur",
  "grooves",
  "alur",
  "rainures",
  "ranuras"
 ],
 [
  "berulir ulir",
  "ulir",
  "thread",
  "ulir",
  "filetage",
  "rosca"
 ],
 [
  "berengsel engsel",
  "engsel",
  "hinge",
  "engsel",
  "charnière",
  "bisagra"
 ],
 [
  "berlubang lubang",
  "lubang",
  "openings",
  "bukaan",
  "ouvertures",
  "aberturas"
 ],
 [
  "pegangan gagang",
  "gagang",
  "handle",
  "pemegang",
  "poignée",
  "mango"
 ],
 [
  "kenop",
  "kenop",
  "knob",
  "tombol putar",
  "molette",
  "mando giratorio"
 ],
 [
  "layar",
  "layar",
  "display",
  "paparan",
  "écran",
  "pantalla"
 ],
 [
  "kabel",
  "kabel",
  "cable",
  "kabel",
  "câble",
  "cable"
 ],
 [
  "tombol",
  "tombol",
  "button",
  "butang",
  "bouton",
  "botón"
 ],
 [
  "nosel",
  "nosel",
  "nozzle",
  "muncung",
  "buse",
  "boquilla"
 ],
 [
  "konektor",
  "konektor",
  "connector",
  "penyambung",
  "connecteur",
  "conector"
 ],
 [
  "port",
  "port",
  "port",
  "port",
  "orifice de raccordement",
  "puerto"
 ],
 [
  "cincin",
  "cincin",
  "ring",
  "gelang",
  "anneau",
  "anillo"
 ],
 [
  "keran",
  "keran",
  "tap",
  "pili",
  "robinet",
  "llave de paso"
 ],
 [
  "klem",
  "klem",
  "clamp",
  "pengapit",
  "pince de fixation",
  "abrazadera"
 ],
 [
  "tutup",
  "tutup",
  "lid",
  "tudung",
  "couvercle",
  "tapa"
 ],
 [
  "sumbat",
  "sumbat",
  "stopper",
  "penyumbat",
  "bouchon",
  "tapón"
 ],
 [
  "sekrup",
  "sekrup",
  "screw",
  "skru",
  "vis",
  "tornillo"
 ],
 [
  "skala",
  "skala",
  "scale markings",
  "tanda skala",
  "graduations",
  "graduaciones"
 ],
 [
  "rak",
  "rak",
  "rack",
  "rak",
  "portoir",
  "gradilla"
 ],
 [
  "baki",
  "baki",
  "tray",
  "dulang",
  "plateau",
  "bandeja"
 ],
 [
  "kisi",
  "kisi",
  "grid",
  "kekisi",
  "grille",
  "rejilla"
 ],
 [
  "pelat",
  "pelat",
  "plate",
  "plat",
  "plaque",
  "placa"
 ],
 [
  "pintu",
  "pintu",
  "door",
  "pintu",
  "porte",
  "puerta"
 ],
 [
  "ruang",
  "ruang",
  "chamber",
  "ruang",
  "compartiment",
  "compartimento"
 ],
 [
  "cabang",
  "cabang",
  "branch",
  "cabang",
  "ramification",
  "derivación"
 ],
 [
  "kaki",
  "kaki",
  "supporting feet",
  "kaki",
  "pieds",
  "patas"
 ],
 [
  "bibir",
  "bibir",
  "rim",
  "bibir",
  "rebord",
  "borde"
 ],
 [
  "cerat",
  "cerat",
  "spout",
  "muncung tuang",
  "bec verseur",
  "pico vertedor"
 ],
 [
  "leher",
  "leher",
  "neck",
  "leher",
  "col",
  "cuello"
 ],
 [
  "batang",
  "batang",
  "shaft or stem",
  "batang",
  "tige",
  "vástago"
 ],
 [
  "jari",
  "jari",
  "finger section",
  "bahagian jari",
  "partie pour les doigts",
  "sección de los dedos"
 ],
 [
  "manset",
  "manset",
  "cuff",
  "manset",
  "manchette",
  "puño"
 ],
 [
  "alas",
  "alas",
  "base",
  "tapak",
  "base",
  "base"
 ],
 [
  "bingkai rangka",
  "rangka",
  "frame",
  "rangka",
  "cadre",
  "marco"
 ],
 [
  "logam",
  "tampilan logam",
  "metallic appearance",
  "rupa logam",
  "aspect métallique",
  "aspecto metálico"
 ],
 [
  "kaca",
  "tampilan kaca",
  "glass-like appearance",
  "rupa kaca",
  "aspect du verre",
  "aspecto de vidrio"
 ],
 [
  "plastik",
  "tampilan plastik",
  "plastic-like appearance",
  "rupa plastik",
  "aspect plastique",
  "aspecto plástico"
 ],
 [
  "kain",
  "tampilan tekstil",
  "textile appearance",
  "rupa tekstil",
  "aspect textile",
  "aspecto textil"
 ],
 [
  "keramik porselen",
  "tampilan keramik",
  "ceramic appearance",
  "rupa seramik",
  "aspect céramique",
  "aspecto cerámico"
 ]
];
const modifiers = [
 [
  "kaca",
  "glass",
  "kaca",
  "verre",
  "vidrio"
 ],
 [
  "laboratorium lab",
  "laboratory",
  "makmal",
  "laboratoire",
  "laboratorio"
 ],
 [
  "tabung",
  "tube",
  "tiub",
  "tube",
  "tubo"
 ],
 [
  "pipet",
  "pipette",
  "pipet",
  "pipette",
  "pipeta"
 ],
 [
  "sampel",
  "sample",
  "sampel",
  "échantillon",
  "muestra"
 ],
 [
  "mikropipet",
  "micropipette",
  "mikropipet",
  "micropipette",
  "micropipeta"
 ],
 [
  "botol",
  "bottle",
  "botol",
  "flacon",
  "frasco"
 ],
 [
  "meja",
  "table",
  "meja",
  "table",
  "mesa"
 ],
 [
  "logam",
  "metal",
  "logam",
  "métal",
  "metal"
 ],
 [
  "vakum",
  "vacuum",
  "vakum",
  "vide",
  "vacío"
 ],
 [
  "ujung",
  "tip",
  "hujung",
  "embout",
  "punta"
 ],
 [
  "pelindung",
  "guard",
  "pelindung",
  "protection",
  "protección"
 ],
 [
  "air",
  "water",
  "air",
  "eau",
  "agua"
 ],
 [
  "tutup bertutup",
  "lid",
  "penutup",
  "couvercle",
  "tapa"
 ],
 [
  "filter filtrasi",
  "filtration",
  "penurasan",
  "filtration",
  "filtración"
 ],
 [
  "ruang",
  "chamber",
  "kebuk",
  "chambre",
  "cámara"
 ],
 [
  "bening",
  "transparent",
  "lutsinar",
  "transparent",
  "transparente"
 ],
 [
  "persegi",
  "quadrangular",
  "segi empat",
  "quadrangulaire",
  "cuadrangular"
 ],
 [
  "kantong",
  "bag",
  "beg",
  "sachet",
  "bolsa"
 ],
 [
  "vial",
  "vial",
  "vial",
  "fiole",
  "vial"
 ],
 [
  "pendingin",
  "cooling",
  "penyejukan",
  "refroidissement",
  "refrigeración"
 ],
 [
  "kabel",
  "cable",
  "kabel",
  "câble",
  "cable"
 ],
 [
  "segel",
  "seal",
  "pengedap",
  "joint",
  "sello"
 ],
 [
  "pemanas",
  "heating",
  "pemanasan",
  "chauffage",
  "calefacción"
 ],
 [
  "mikroskop",
  "microscope",
  "mikroskop",
  "microscope",
  "microscopio"
 ],
 [
  "baja",
  "steel",
  "keluli",
  "acier",
  "acero"
 ],
 [
  "pipa",
  "pipe",
  "paip",
  "tube",
  "tubo"
 ],
 [
  "penyimpanan",
  "storage",
  "penyimpanan",
  "stockage",
  "almacenamiento"
 ],
 [
  "katup",
  "valve",
  "injap",
  "vanne",
  "válvula"
 ],
 [
  "bola",
  "ball",
  "bebola",
  "bille",
  "bola"
 ],
 [
  "kepala",
  "head",
  "kepala",
  "tête",
  "cabezal"
 ],
 [
  "bundar bulat",
  "round",
  "bulat",
  "rond",
  "redondo"
 ],
 [
  "silinder",
  "cylindrical",
  "silinder",
  "cylindrique",
  "cilíndrico"
 ],
 [
  "rotor",
  "rotor",
  "rotor",
  "rotor",
  "rotor"
 ],
 [
  "plastik",
  "plastic",
  "plastik",
  "plastique",
  "plástico"
 ],
 [
  "klem",
  "clamp",
  "pengapit",
  "pince",
  "abrazadera"
 ],
 [
  "mikro",
  "micro",
  "mikro",
  "micro",
  "micro"
 ],
 [
  "ulir",
  "thread",
  "ulir",
  "filetage",
  "rosca"
 ],
 [
  "karet",
  "rubber",
  "getah",
  "caoutchouc",
  "goma"
 ],
 [
  "sentrifus",
  "centrifuge",
  "empar",
  "centrifugeuse",
  "centrífuga"
 ],
 [
  "suhu",
  "temperature",
  "suhu",
  "température",
  "temperatura"
 ],
 [
  "daya",
  "power",
  "kuasa",
  "alimentation",
  "alimentación"
 ],
 [
  "pengganti",
  "replacement part",
  "alat ganti",
  "pièce de rechange",
  "repuesto"
 ],
 [
  "preparat",
  "microscope slide",
  "slaid mikroskop",
  "lame de microscope",
  "portaobjetos"
 ],
 [
  "genggam",
  "handheld",
  "genggam",
  "à main",
  "de mano"
 ],
 [
  "digital",
  "digital",
  "digital",
  "numérique",
  "digital"
 ],
 [
  "silikon",
  "silicone",
  "silikon",
  "silicone",
  "silicona"
 ],
 [
  "magnetik",
  "magnetic",
  "magnet",
  "magnétique",
  "magnético"
 ],
 [
  "keramik",
  "ceramic",
  "seramik",
  "céramique",
  "cerámica"
 ],
 [
  "kerucut konis",
  "conical",
  "kon",
  "conique",
  "cónico"
 ],
 [
  "spiral",
  "spiral",
  "berpilin",
  "spirale",
  "espiral"
 ],
 [
  "manual",
  "manual",
  "manual",
  "manuel",
  "manual"
 ],
 [
  "elektrik listrik",
  "electric",
  "elektrik",
  "électrique",
  "eléctrico"
 ],
 [
  "elektronik",
  "electronic",
  "elektronik",
  "électronique",
  "electrónico"
 ],
 [
  "otomatis",
  "automatic",
  "automatik",
  "automatique",
  "automático"
 ],
 [
  "porselen",
  "porcelain",
  "porselin",
  "porcelaine",
  "porcelana"
 ],
 [
  "pipih datar",
  "flat",
  "rata",
  "plat",
  "plano"
 ],
 [
  "benang",
  "thread",
  "benang",
  "fil",
  "hilo"
 ],
 [
  "aluminium aluminum",
  "aluminium",
  "aluminium",
  "aluminium",
  "aluminio"
 ],
 [
  "polipropilena",
  "polypropylene",
  "polipropilena",
  "polypropylène",
  "polipropileno"
 ],
 [
  "kriogenik",
  "cryogenic",
  "kriogenik",
  "cryogénie",
  "criogenia"
 ],
 [
  "binokular",
  "binocular",
  "binokular",
  "binoculaire",
  "binocular"
 ],
 [
  "steril",
  "sterile",
  "steril",
  "stérile",
  "estéril"
 ],
 [
  "kecil mini",
  "small",
  "kecil",
  "petit format",
  "formato pequeño"
 ],
 [
  "panjang",
  "long",
  "panjang",
  "long",
  "largo"
 ],
 [
  "pendek",
  "short",
  "pendek",
  "court",
  "corto"
 ],
 [
  "besar",
  "large",
  "besar",
  "grand format",
  "formato grande"
 ],
 [
  "perak",
  "silver-coloured",
  "warna perak",
  "argenté",
  "plateado"
 ],
 [
  "biru",
  "blue",
  "biru",
  "bleu",
  "azul"
 ],
 [
  "hijau",
  "green",
  "hijau",
  "vert",
  "verde"
 ],
 [
  "merah",
  "red",
  "merah",
  "rouge",
  "rojo"
 ],
 [
  "hitam",
  "black",
  "hitam",
  "noir",
  "negro"
 ],
 [
  "putih",
  "white",
  "putih",
  "blanc",
  "blanco"
 ],
 [
  "pH",
  "pH",
  "pH",
  "pH",
  "pH"
 ],
 [
  "PTFE",
  "PTFE",
  "PTFE",
  "PTFE",
  "PTFE"
 ],
 [
  "PVC",
  "PVC",
  "PVC",
  "PVC",
  "PVC"
 ],
 [
  "NMR",
  "NMR",
  "NMR",
  "RMN",
  "RMN"
 ],
 [
  "PFA",
  "PFA",
  "PFA",
  "PFA",
  "PFA"
 ],
 [
  "PP",
  "PP",
  "PP",
  "PP",
  "PP"
 ]
];
const formats = {
 "Decant": [
  "Parfum dekant",
  "Decant",
  "Wangian dekant",
  "Décant de parfum",
  "Decant de perfume"
 ],
 "Botol Reguler": [
  "Botol reguler",
  "Regular bottle",
  "Botol biasa",
  "Flacon standard",
  "Frasco estándar"
 ],
 "Tester": [
  "Tester",
  "Tester",
  "Penguji wangian",
  "Testeur",
  "Probador"
 ],
 "Vial / Sample": [
  "Vial sampel",
  "Sample vial",
  "Vial sampel",
  "Échantillon en fiole",
  "Vial de muestra"
 ],
 "Miniatur": [
  "Miniatur",
  "Miniature",
  "Miniatur",
  "Miniature",
  "Miniatura"
 ],
 "Gift Set": [
  "Set hadiah",
  "Gift set",
  "Set hadiah",
  "Coffret cadeau",
  "Estuche de regalo"
 ],
 "Deodoran": [
  "Deodoran",
  "Deodorant",
  "Deodoran",
  "Déodorant",
  "Desodorante"
 ],
 "Body Mist": [
  "Semprotan tubuh",
  "Body mist",
  "Semburan badan",
  "Brume corporelle",
  "Bruma corporal"
 ],
 "Hair Mist": [
  "Semprotan rambut",
  "Hair mist",
  "Semburan rambut",
  "Brume capillaire",
  "Bruma capilar"
 ],
 "Segel Rusak": [
  "Segel rusak",
  "Damaged seal",
  "Pengedap rosak",
  "Scellé endommagé",
  "Precinto dañado"
 ],
 "Kotak Rusak": [
  "Kotak rusak",
  "Damaged carton",
  "Kotak rosak",
  "Boîte endommagée",
  "Caja dañada"
 ],
 "Designer": [
  "Parfum desainer",
  "Designer fragrance",
  "Wangian pereka",
  "Parfum de créateur",
  "Perfume de diseñador"
 ],
 "Niche": [
  "Parfum niche",
  "Niche fragrance",
  "Wangian khusus",
  "Parfum de niche",
  "Perfume de nicho"
 ],
 "Lokal": [
  "Parfum lokal",
  "Local fragrance",
  "Wangian tempatan",
  "Parfum de la catégorie locale",
  "Perfume de categoría local"
 ],
 "Timur Tengah": [
  "Parfum Timur Tengah",
  "Middle Eastern fragrance",
  "Wangian Timur Tengah",
  "Parfum du Moyen-Orient",
  "Perfume de Oriente Medio"
 ],
 "Luxury Fragrance": [
  "Parfum mewah",
  "Luxury fragrance",
  "Wangian mewah",
  "Parfum de luxe",
  "Perfume de lujo"
 ],
 "Miniso": [
  "Parfum Miniso",
  "Miniso fragrance",
  "Wangian Miniso",
  "Parfum Miniso",
  "Perfume Miniso"
 ],
 "Parfum": [
  "Parfum",
  "Fragrance",
  "Wangian",
  "Parfum",
  "Perfume"
 ],
 "Aksesoris": [
  "Aksesori parfum",
  "Fragrance accessory",
  "Aksesori wangian",
  "Accessoire de parfumerie",
  "Accesorio de perfumería"
 ],
 "Bundle": [
  "Paket gabungan",
  "Bundle",
  "Pakej gabungan",
  "Lot",
  "Lote"
 ]
};
const fragranceProfiles = {
 "decant": [
  "Dekant merupakan sebagian isi parfum yang dipindahkan dari wadah asal ke wadah lain. Nama parfum mengidentifikasi wewangiannya, sedangkan volume dekant mengidentifikasi porsinya. Bentuk wadah kecil dapat berbeda dari desain flakon reguler. Wadah itu sendiri tidak memberi informasi tentang ukuran botol asal, jenis tutup aslinya atau jumlah unit yang pernah dihasilkan dari botol tersebut.",
  "A decant is a portion of fragrance transferred from its original container into a separate vessel. The fragrance name identifies the scent, while the decant volume identifies the portion. The smaller container can differ from the retail flacon. It does not identify the source bottle's size, the original closure or the number of portions taken from that bottle.",
  "Dekant ialah sebahagian wangian yang dipindahkan daripada bekas asal ke bekas lain. Nama wangian mengenal pasti harumannya, manakala isi padu dekant mengenal pasti bahagiannya. Botol kecil boleh berbeza daripada flakon runcit. Bekas tersebut tidak menerangkan saiz botol asal, jenis penutup asal atau jumlah bahagian yang diambil daripada botol itu.",
  "Un décant correspond à une portion de parfum transvasée du contenant initial dans un autre récipient. Le nom identifie la fragrance et le volume identifie la portion. Le petit contenant peut différer du flacon de vente. Sa forme ne renseigne ni sur la taille du flacon d’origine, ni sur sa fermeture, ni sur le nombre de portions prélevées.",
  "Un decant es una porción de perfume trasladada desde el envase original a otro recipiente. El nombre identifica la fragancia y el volumen identifica la porción. El recipiente pequeño puede diferir del frasco comercial. Su forma no indica el tamaño del frasco de origen, su cierre ni el número de porciones extraídas."
 ],
 "regular": [
  "Botol reguler mengacu pada penyajian parfum dalam flakon untuk varian yang tercantum. Satu nama parfum dapat mencakup beberapa ukuran flakon. Bentuk luar atau perbandingan tinggi botol dengan tutupnya membantu mengenali keluarga kemasan, tetapi tidak menetapkan isi bersih. Keterangan botol reguler juga tidak menetapkan bentuk dus, sistem isi ulang atau jumlah semprotan per botol.",
  "A regular bottle identifies the presentation of the listed variant in a retail flacon. A fragrance name can appear on several bottle sizes. The outline and the height of the cap relative to the body may identify a packaging family, but do not establish net contents. The regular-bottle designation alone says nothing about the carton, refill mechanism or sprays per bottle.",
  "Botol biasa merujuk persembahan varian wangian dalam flakon runcit. Satu nama wangian boleh hadir dalam beberapa saiz botol. Garis luar dan tinggi penutup berbanding badan membantu mengecam keluarga pembungkusan tetapi tidak menetapkan kandungan bersih. Keterangan botol biasa juga tidak menetapkan bentuk kotak, mekanisme isi semula atau bilangan semburan.",
  "Le flacon standard désigne la présentation commerciale de la variante indiquée. Un nom de parfum peut figurer sur plusieurs contenances. La silhouette et la hauteur du bouchon par rapport au corps aident à reconnaître une gamme d’emballages, sans établir le contenu net. La mention du flacon standard ne précise ni l’étui, ni le mécanisme de recharge, ni le nombre de pulvérisations.",
  "El frasco estándar identifica la presentación comercial de la variante. Un mismo nombre puede aparecer en varios tamaños de frasco. La silueta y la altura del tapón respecto al cuerpo ayudan a reconocer una familia de envases, pero no establecen el contenido neto. Esta designación tampoco precisa el estuche, el mecanismo de recarga ni el número de pulverizaciones."
 ],
 "tester": [
  "Sebutan tester menjelaskan peruntukan unit sebagai contoh pengenalan produk. Penamaan ini terpisah dari nama varian, konsentrasi dan volume. Bentuk botol dapat menyerupai flakon reguler, sementara rincian tutup, dus atau penanda pada kemasan bergantung pada edisinya. Kata tester saja tidak menunjukkan tingkat isi, kondisi segel atau perubahan pada formulanya.",
  "The tester designation identifies a unit intended to demonstrate a product. It is separate from the variant name, concentration and volume. Its bottle may resemble the regular flacon, while the cap, carton or marking depends on the edition. The term tester by itself does not establish the fill level, seal condition or a change of formula.",
  "Istilah penguji menerangkan tujuan unit untuk memperkenalkan produk. Istilah ini berasingan daripada nama varian, kepekatan dan isi padu. Botolnya boleh menyerupai flakon biasa, tetapi penutup, kotak dan penandaan bergantung pada edisi. Istilah penguji sahaja tidak menentukan tahap isian, keadaan pengedap atau perubahan formula.",
  "La mention testeur identifie une unité destinée à la présentation du produit. Elle se distingue du nom de la variante, de la concentration et du volume. Le flacon peut ressembler à la présentation standard, tandis que le bouchon, l’étui et le marquage dépendent de l’édition. Cette mention ne précise à elle seule ni le niveau de remplissage, ni l’état du scellé, ni une modification de formule.",
  "La denominación probador identifica una unidad destinada a presentar el producto. Es independiente del nombre de la variante, la concentración y el volumen. El frasco puede parecerse al estándar, mientras que el tapón, el estuche y las marcas dependen de la edición. El término probador no establece por sí solo el nivel de llenado, el estado del precinto ni cambios de fórmula."
 ],
 "sample": [
  "Vial sampel merupakan penyajian contoh dalam wadah kecil. Nama parfum mengacu pada wewangian di dalamnya, sedangkan istilah vial menjelaskan wadah contoh. Bentuk penerapan dapat berbeda antarvial dan tidak selalu mengikuti mekanisme flakon reguler. Keterangan vial juga tidak menetapkan bahwa sampel ini merupakan miniatur dengan desain botol yang sama atau bahwa ada dus tertentu.",
  "A sample vial presents a small fragrance sample. The perfume name identifies the scent, while vial describes the sample container. Application mechanisms can vary and need not follow the regular flacon. The vial designation does not establish that this sample is a miniature replica of the full-size bottle or that it includes a particular carton.",
  "Vial sampel membentangkan contoh wangian dalam bekas kecil. Nama wangian merujuk harumannya, manakala vial merujuk bekas sampel. Kaedah pemakaian boleh berlainan dan tidak semestinya mengikut mekanisme flakon biasa. Istilah vial tidak bermakna botol itu salinan miniatur botol biasa atau dilengkapi kotak tertentu.",
  "L’échantillon en fiole présente une petite quantité de fragrance. Le nom de parfum identifie la fragrance et le mot fiole décrit le récipient. Le mode d’application peut varier et ne suit pas nécessairement celui du flacon standard. La mention de fiole n’implique ni une réplique miniature du grand flacon, ni la présence d’un étui déterminé.",
  "Un vial presenta una pequeña muestra de fragancia. El nombre identifica el perfume, mientras que vial describe el recipiente de muestra. El modo de aplicación puede variar y no tiene por qué reproducir el del frasco estándar. La mención de vial no establece que sea una réplica en miniatura del frasco grande ni que incluya un estuche concreto."
 ],
 "mini": [
  "Miniatur menjelaskan ukuran penyajian yang lebih kecil dalam lini parfum. Istilah ini membantu membedakannya dari dekant yang berasal dari pemindahan isi botol. Bentuk miniatur bisa mengikuti tema flakon reguler, tetapi mekanisme penutup, skala hiasan dan cara pengeluaran isi dapat berbeda. Nama miniatur sendiri tidak memberikan volume dalam mililiter.",
  "A miniature is a smaller presentation within a fragrance line. The term distinguishes it from a decant transferred out of another bottle. A miniature can echo the regular flacon's design while differing in closure, scale of decoration or dispensing mechanism. The word miniature alone does not specify a millilitre volume.",
  "Miniatur menerangkan persembahan bersaiz kecil dalam satu barisan wangian. Istilah ini membezakannya daripada dekant yang dipindahkan daripada botol lain. Bentuk miniatur mungkin menyerupai flakon biasa, namun penutup, skala hiasan dan mekanisme pengeluaran isi boleh berbeza. Nama miniatur sahaja tidak memberikan angka mililiter.",
  "Une miniature est une présentation réduite d’une ligne de parfum. Ce terme la distingue d’un décant transvasé depuis un autre flacon. Elle peut reprendre le dessin du grand flacon avec une fermeture, une échelle décorative ou un système de distribution différents. Le mot miniature ne définit pas à lui seul le volume en millilitres.",
  "Una miniatura es una presentación pequeña dentro de una línea de perfumes. Se distingue de un decant trasvasado desde otro frasco. Puede reproducir el diseño del frasco estándar con cambios de cierre, escala decorativa o dosificación. La palabra miniatura por sí sola no identifica un volumen en mililitros."
 ],
 "set": [
  "Dalam satu set, nama parfum dapat menamai keseluruhan paket, sementara tiap komponen mempunyai jenis dan volume sendiri. Penulisan dengan tanda tambah mengelompokkan beberapa isi, dan angka perkalian menyatakan jumlah unit dengan ukuran yang sama. Jumlah unit, volume tiap unit dan total isi menjawab pertanyaan berbeda. Satu angka pada judul tidak cukup untuk menetapkan ukuran seluruh komponen.",
  "In a set, the fragrance name may identify the whole presentation while each component has its own type and volume. A plus sign groups components and a multiplication sign indicates multiple units of a stated size. Unit count, volume per unit and total content describe different things. A single number in the title cannot determine the size of every component.",
  "Dalam satu set, nama wangian boleh menamakan seluruh pakej sedangkan setiap komponen mempunyai jenis dan isi padu sendiri. Tanda tambah menghimpunkan komponen dan tanda darab menandakan beberapa unit pada saiz tertentu. Bilangan unit, isi padu setiap unit dan jumlah kandungan membawa maksud berlainan. Satu angka dalam tajuk tidak menentukan saiz semua komponen.",
  "Dans un coffret, le nom du parfum peut désigner l’ensemble alors que chaque composant possède sa nature et sa contenance. Un signe plus sépare les composants et une multiplication indique plusieurs unités d’un volume donné. Le nombre de pièces, le volume unitaire et le contenu total répondent à des questions distinctes. Un chiffre isolé dans le titre ne définit pas toutes les contenances.",
  "En un estuche, el nombre del perfume puede identificar el conjunto mientras que cada componente tiene su tipo y volumen. El signo más agrupa componentes y la multiplicación indica varias unidades del tamaño escrito. El número de unidades, el volumen unitario y el contenido total describen cosas distintas. Una cifra aislada en el título no determina el tamaño de todos los componentes."
 ],
 "other": [
  "Sebutan pada entri mengidentifikasi satu varian dalam kelompok wewangian dan produk terkait. Nama lini yang sama dapat muncul pada beberapa bentuk kemasan, ukuran atau produk pendamping. Keterangan kategori menyebutkan cara sumber mengelompokkan barang. Kategori itu sendiri tidak menetapkan model botol, isi suatu set, jenis aplikator atau kondisi fisik kemasan.",
  "The designation identifies one variant among fragrances and related products. A line name can appear on different presentations, sizes or accompanying articles. The category records how the source groups the item. That category alone does not establish the bottle design, contents of a set, applicator type or physical condition of the packaging.",
  "Nama ini mengenal pasti satu varian dalam kumpulan wangian dan produk berkaitan. Nama barisan yang sama boleh muncul pada bentuk pembungkusan, saiz atau produk pelengkap berlainan. Kategori menyatakan cara sumber mengelaskan item. Kategori itu sahaja tidak menetapkan reka bentuk botol, isi set, jenis aplikator atau keadaan pembungkusan.",
  "La désignation identifie une variante parmi les parfums et articles associés. Une même ligne peut apparaître sous plusieurs présentations, tailles ou produits complémentaires. La catégorie reprend le classement de l’article dans la source. Elle ne définit pas à elle seule le dessin du flacon, le contenu d’un coffret, le type d’applicateur ou l’état de l’emballage.",
  "La denominación identifica una variante entre perfumes y productos relacionados. Una línea puede incluir distintas presentaciones, tamaños o artículos complementarios. La categoría recoge la clasificación del artículo en la fuente. Por sí sola no establece el diseño del frasco, el contenido del estuche, el tipo de aplicador ni el estado del envase."
 ],
 "condition": [
  "Keterangan kondisi melekat pada kemasan yang disebut dalam nama varian. Kondisi segel dan kondisi kotak menjelaskan bagian berbeda. Keterangan tersebut tidak mengidentifikasi adanya kehilangan isi, perubahan cairan atau kerusakan flakon. Nama parfum, volume dan konsentrasi tetap merupakan bidang identitas yang perlu dibaca secara terpisah.",
  "The condition note applies to the packaging element named for this variant. A seal and a carton are separate elements. The note does not establish loss of contents, a change in the liquid or damage to the flacon. The fragrance name, volume and concentration remain distinct elements of the variant's identity.",
  "Catatan keadaan merujuk bahagian pembungkusan yang dinamakan bagi varian ini. Pengedap dan kotak ialah unsur berlainan. Catatan tersebut tidak menetapkan kehilangan kandungan, perubahan cecair atau kerosakan flakon. Nama wangian, isi padu dan kepekatan merupakan unsur identiti berasingan.",
  "La mention d’état s’applique à l’élément d’emballage nommé pour cette variante. Le scellé et l’étui sont distincts. La mention n’établit ni perte de contenu, ni modification du liquide, ni détérioration du flacon. Le nom de parfum, le volume et la concentration restent des éléments d’identité séparés.",
  "La nota de estado se refiere al elemento de envase citado en la variante. El precinto y la caja son elementos distintos. La nota no establece pérdida de contenido, cambios en el líquido ni daños en el frasco. El nombre, el volumen y la concentración siguen siendo elementos independientes de la identidad."
 ],
 "mist": [
  "Istilah semprotan merujuk pada bentuk penyajian produk. Nama varian membedakan produk rambut dari produk tubuh walaupun dua barang dalam satu lini dapat menggunakan tema kemasan serupa. Bentuk kepala semprot menjelaskan wadah dan mekanisme keluarnya isi. Bentuk tersebut sendiri tidak mengidentifikasi formula, ukuran tetesan atau konsentrasi bahan pewangi.",
  "The mist designation identifies the product presentation. The variant name distinguishes a hair product from a body product even when both share a packaging theme within one line. The spray head concerns the container and delivery mechanism. Its form does not identify the formula, droplet size or concentration of fragrance material.",
  "Istilah semburan mengenal pasti bentuk persembahan produk. Nama varian membezakan produk rambut daripada produk badan walaupun kedua-duanya mempunyai tema pembungkusan sama. Kepala semburan menerangkan bekas dan mekanisme penghantaran. Bentuknya tidak menentukan formula, saiz titisan atau kepekatan bahan wangian.",
  "La mention de brume identifie une présentation. Le nom de variante distingue un produit capillaire d’un produit corporel, même s’ils partagent un thème d’emballage. La tête de pulvérisation relève du contenant et du système de distribution. Sa forme n’indique ni la formule, ni la taille des gouttelettes, ni la concentration en substances parfumantes.",
  "La mención de bruma identifica una presentación. El nombre de variante distingue un producto capilar de uno corporal aunque compartan diseño de envase. El cabezal pulverizador corresponde al recipiente y al mecanismo de distribución. Su forma no identifica la fórmula, el tamaño de las gotas ni la concentración de materias aromáticas."
 ],
 "accessory": [
  "Aksesori perjalanan berhubungan dengan wadah atau cara membawa barang. Angka ukuran pada nama dapat menjelaskan kapasitas wadah. Kapasitas dan jumlah cairan yang termasuk merupakan dua informasi berbeda. Nama aksesori saja tidak menetapkan adanya isi parfum, bahan pewangi tertentu atau flakon utama dalam penyajian tersebut.",
  "A travel accessory concerns a container or a way of carrying an item. A size in the designation can describe the capacity of a container. Capacity and the quantity of liquid included are different facts. The name of an accessory alone does not establish that fragrance liquid, a particular formula or a full-size flacon is included.",
  "Aksesori perjalanan merujuk bekas atau cara membawa sesuatu barang. Saiz dalam nama boleh menerangkan kapasiti bekas. Kapasiti dan jumlah cecair yang disertakan ialah maklumat berlainan. Nama aksesori sahaja tidak menentukan sama ada persembahan termasuk wangian, formula tertentu atau flakon bersaiz biasa.",
  "Un accessoire de voyage concerne un contenant ou un mode de transport. Une taille dans la désignation peut exprimer la capacité d’un récipient. La capacité et la quantité de liquide incluse sont distinctes. Le nom d’accessoire seul ne confirme ni la présence de parfum liquide, ni une formule particulière, ni un grand flacon.",
  "Un accesorio de viaje se refiere a un recipiente o a una forma de transportar un artículo. El tamaño indicado puede describir la capacidad del envase. La capacidad y la cantidad de líquido incluida son datos distintos. El nombre de un accesorio no establece que incluya perfume, una fórmula determinada ni un frasco de tamaño estándar."
 ],
 "deodorant": [
  "Deodoran dalam lini wewangian mempunyai nama produk sendiri, walaupun dapat memakai nama lini yang sama dengan parfum. Penamaan stik, bila tercantum, menjelaskan bentuk penyajian. Massa bersih dalam gram dan volume cairan dalam mililiter merupakan besaran berbeda. Desain wadah, jenis penutup dan mekanisme dasar tidak memberikan ukuran untuk komposisi atau kinerja produk.",
  "A deodorant in a fragrance line is a separate product even when it shares the perfume's line name. Where the designation specifies a stick, that word describes its presentation. Net mass in grams and liquid volume in millilitres are different quantities. The container, closure or base mechanism does not quantify composition or performance.",
  "Deodoran dalam barisan wangian merupakan produk tersendiri walaupun menggunakan nama barisan yang sama. Istilah stik, apabila dinyatakan, menerangkan bentuk persembahan. Jisim bersih dalam gram dan isi padu cecair dalam mililiter ialah kuantiti berlainan. Bekas, penutup dan mekanisme tapak tidak mengukur komposisi atau prestasi produk.",
  "Un déodorant d’une ligne parfumée constitue un produit à part entière même s’il reprend le nom de la ligne. Le mot stick, lorsqu’il figure dans la désignation, précise la présentation. Masse nette en grammes et volume liquide en millilitres sont des grandeurs distinctes. Le contenant, la fermeture et le mécanisme de base ne quantifient ni la composition ni la performance.",
  "Un desodorante de una línea perfumada es un producto propio aunque comparta el nombre de la línea. La mención de barra, cuando aparece, describe su presentación. La masa neta en gramos y el volumen de líquido en mililitros son magnitudes distintas. El envase, el cierre y el mecanismo de la base no cuantifican la composición ni las prestaciones."
 ]
};
const copy = {
 "labIntro": [
  "{name} termasuk dalam kelompok {cat}. Daftar produk memberikan nama rujukan “{source}” dan nomor {ref}. Nama rujukan menghubungkan istilah katalog dengan model atau kelompok varian yang tercantum pada sumber.",
  "{name} belongs to the category {cat}. The product list gives the reference designation “{source}” and the reference {ref}. This wording links the catalogue label to the model or variant group in the source.",
  "{name} tergolong dalam kategori {cat}. Senarai produk memberikan nama rujukan “{source}” dan nombor {ref}. Nama rujukan ini memadankan label katalog dengan model atau kumpulan varian dalam sumber.",
  "{name} figure dans la catégorie « {cat} ». La liste de produits donne la désignation de référence « {source} » et le numéro {ref}. Cette désignation relie l’intitulé du catalogue au modèle ou au groupe de variantes de la source.",
  "{name} figura en la categoría «{cat}». La lista de productos indica la denominación de referencia «{source}» y el número {ref}. Ese nombre vincula el título del catálogo con el modelo o el grupo de variantes de la fuente."
 ],
 "features": [
  "Ciri yang disebut pada keterangan gambar mencakup {features}.",
  "The illustration description identifies the following visual features: {features}.",
  "Keterangan ilustrasi menyenaraikan ciri visual berikut: {features}.",
  "La description de l’illustration relève les caractéristiques visuelles suivantes : {features}.",
  "La descripción de la ilustración identifica estos rasgos visibles: {features}."
 ],
 "visualBasis": [
  "Ilustrasi katalog membantu membedakan bentuk keseluruhan, batas antarkomponen dan orientasinya. Sudut pandang dan pencahayaan dapat mengubah kesan panjang atau warna. Gambar sumber merupakan rekonstruksi visual; ukuran gambar dalam piksel menjelaskan berkas ilustrasinya, sedangkan dimensi fisik produk memerlukan angka dan satuan ukuran pada spesifikasi model.",
  "The catalogue illustration helps identify the outline, boundaries between parts and their orientation. Perspective and lighting can change apparent length or colour. The source image is a visual reconstruction. Its pixel dimensions describe the illustration file; physical dimensions require measurements with units in the model specification.",
  "Ilustrasi katalog membantu mengenal garis luar, sempadan antara bahagian dan orientasi. Perspektif dan pencahayaan boleh mengubah panjang atau warna yang kelihatan. Gambar sumber merupakan binaan visual. Dimensi piksel menerangkan fail ilustrasi, manakala dimensi fizikal produk memerlukan ukuran berserta unit pada spesifikasi model.",
  "L’illustration du catalogue renseigne sur la silhouette, les limites entre les pièces et leur orientation. Perspective et éclairage peuvent modifier la longueur ou la couleur apparente. L’image source est une reconstitution visuelle. Ses dimensions en pixels décrivent le fichier graphique ; les dimensions physiques nécessitent des mesures accompagnées de leurs unités dans la spécification du modèle.",
  "La ilustración del catálogo ayuda a identificar el contorno, los límites entre piezas y su orientación. La perspectiva y la iluminación pueden modificar la longitud o el color aparentes. La fuente presenta una reconstrucción visual. Sus dimensiones en píxeles describen el archivo gráfico; las dimensiones físicas requieren medidas con unidades en la especificación del modelo."
 ],
 "labVariants": [
  "Penamaan pemasok mempertahankan penanda seri, singkatan bahan atau kode varian bila sumber mencantumkannya. Saat membandingkan dengan nama yang mirip, periksa bagian setelah nama keluarga produk. Sufiks yang berbeda dapat mengidentifikasi bagian atau ukuran lain. Entri {code} merujuk pada nama dan nomor rujukan di atas sebagai satu kesatuan.",
  "The supplier designation preserves series markers, material abbreviations or variant codes when the source includes them. When comparing similar names, consider the terms that follow the family name. A different suffix can identify a different component or size. Entry {code} refers to the combination of designation and reference number given above.",
  "Penamaan pembekal mengekalkan tanda siri, singkatan bahan atau kod varian apabila sumber menyatakannya. Apabila membandingkan nama yang hampir serupa, perhatikan perkataan selepas nama keluarga produk. Akhiran berlainan boleh menandakan komponen atau saiz berbeza. Entri {code} merujuk gabungan nama dan nombor rujukan di atas.",
  "La désignation du fournisseur conserve les repères de série, abréviations de matériau ou codes de variante présents dans la source. Pour rapprocher deux noms voisins, il faut aussi considérer les termes suivant le nom de famille du produit. Un autre suffixe peut distinguer une pièce ou une taille. L’entrée {code} correspond à l’association de la désignation et de la référence ci-dessus.",
  "La denominación del proveedor conserva las marcas de serie, abreviaturas de materiales y códigos de variante presentes en la fuente. Al comparar nombres parecidos, también importan los términos posteriores al nombre de la familia. Un sufijo distinto puede distinguir otra pieza u otro tamaño. La entrada {code} corresponde a la combinación de denominación y referencia indicada arriba."
 ],
 "perfIntro": [
  "{name}. Entri {code} menggunakan kategori “{cat}”. Identitas varian mencakup nama wewangian dan keterangan penyajiannya. Nama yang mirip pada botol, dekant, vial atau set hadiah dapat merujuk pada varian dengan ukuran atau konsentrasi berbeda.",
  "{name}. Entry {code} uses the category “{cat}”. The variant identity combines its fragrance name with the presentation information. Similar names on a bottle, decant, sample vial or gift set can refer to presentations with different volumes or concentrations.",
  "{name}. Entri {code} menggunakan kategori “{cat}”. Identiti varian menggabungkan nama wangian dengan maklumat persembahannya. Nama serupa pada botol, dekant, vial atau set hadiah boleh merujuk kepada varian dengan isi padu atau kepekatan berlainan.",
  "{name}. L’entrée {code} relève de la catégorie « {cat} ». Le nom de la fragrance et les indications de présentation forment l’identité de la variante. Des noms proches sur un flacon, un décant, une fiole ou un coffret peuvent correspondre à des volumes ou des concentrations différents.",
  "{name}. La entrada {code} utiliza la categoría «{cat}». El nombre de la fragancia y su presentación identifican la variante. Nombres parecidos en frascos, decants, viales o estuches pueden corresponder a volúmenes o concentraciones distintos."
 ],
 "volume": [
  "Sumber mencantumkan isi {v}. Angka ini menjelaskan volume yang tertulis untuk penyajian tersebut. Ukuran luar wadah mencakup dinding, ruang di atas cairan dan elemen kemasan, sehingga tidak dapat menggantikan angka isi bersih.",
  "The source lists the contents as {v}. This is the volume information for the stated presentation. The outside of a container includes its walls, headspace and packaging elements, so its dimensions cannot be substituted for a net-content figure.",
  "Sumber mencatatkan isi {v}. Angka ini menerangkan isi padu bagi persembahan berkenaan. Ukuran luar bekas turut merangkumi dinding, ruang di atas cecair dan unsur pembungkusan, maka ukuran tersebut tidak boleh menggantikan nilai kandungan bersih.",
  "La source indique un contenu de {v}. Cette indication de volume concerne la présentation décrite. Les dimensions extérieures englobent les parois, l’espace libre au-dessus du liquide et les éléments d’emballage ; elles ne remplacent donc pas l’indication du contenu net.",
  "La fuente indica un contenido de {v}. Este dato de volumen corresponde a la presentación descrita. Las dimensiones externas incluyen las paredes, el espacio libre sobre el líquido y los elementos del envase, por lo que no sustituyen al contenido neto."
 ],
 "noVolume": [
  "Sumber tidak memberikan nilai isi bersih yang berdiri sendiri pada kolom volume. Ukuran contoh atau botol yang tampak dalam ilustrasi tidak menetapkan berapa mililiter cairan yang dimuat. Karena itu tidak ada angka tambahan yang dapat dilekatkan pada varian ini berdasarkan kemiripan bentuk dengan kemasan lain.",
  "The source gives no separate net-content value in its volume field. The apparent size of a sample or bottle in an illustration cannot establish the number of millilitres it contains. Resemblance to another presentation therefore provides no basis for assigning an additional volume to this variant.",
  "Sumber tidak memberikan nilai kandungan bersih berasingan pada ruangan isi padu. Saiz sampel atau botol dalam ilustrasi tidak menentukan bilangan mililiter cecair. Oleh itu persamaan dengan bentuk pembungkusan lain tidak memberikan asas untuk menambah nilai isi padu bagi varian ini.",
  "La source ne donne pas de valeur distincte de contenu net dans le champ du volume. La taille apparente d’une fiole ou d’un flacon dans l’illustration ne permet pas d’établir sa contenance. La ressemblance avec un autre conditionnement ne justifie donc aucune valeur de volume supplémentaire pour cette variante.",
  "La fuente no proporciona un contenido neto independiente en el campo de volumen. El tamaño aparente de una muestra o un frasco en la ilustración no determina cuántos mililitros contiene. Por tanto, la semejanza con otro envase no justifica añadir una cifra de volumen a esta variante."
 ],
 "conc": [
  "Penamaan konsentrasi pada data adalah {c}. Istilah tersebut membedakan penamaan formulanya dari ukuran isi dan jenis wadah. Nama konsentrasi tidak memberikan persentase bahan pewangi secara pasti, daftar komposisi, piramida aroma atau lama wangi pada kulit. Deskripsi ini hanya menggunakan penamaan yang menyertai varian tersebut.",
  "The source gives the concentration designation {c}. This identifies the naming of the formulation separately from the amount and container type. A concentration name does not specify an exact percentage of aromatic material, a composition, a note pyramid or duration on the skin. The designation here belongs to the individual variant.",
  "Data memberikan penamaan kepekatan {c}. Istilah ini membezakan penamaan formulasi daripada kuantiti dan jenis bekas. Nama kepekatan tidak memberikan peratus bahan aroma yang tepat, senarai ramuan, susunan nota wangian atau tempoh bau pada kulit. Penamaan di sini merujuk kepada varian berkenaan.",
  "La source donne la désignation de concentration {c}. Cette mention distingue l’appellation de la formule de la quantité et du type de contenant. Une désignation de concentration ne donne pas de pourcentage aromatique exact, de composition, de pyramide olfactive ni de durée sur la peau. Elle se rapporte ici à la variante indiquée.",
  "La fuente da la denominación de concentración {c}. Esta mención distingue el nombre de la formulación de la cantidad y del tipo de recipiente. Una denominación de concentración no establece el porcentaje aromático exacto, la composición, la pirámide olfativa ni la duración en la piel. Aquí corresponde a la variante indicada."
 ],
 "noConc": [
  "Kolom konsentrasi tidak memberikan penamaan formula khusus untuk entri ini. Nama lini dan bentuk kemasan merupakan informasi yang terpisah dari penamaan formula. Menyamakan dengan konsentrasi dari barang lain yang memakai nama lini serupa dapat menghasilkan identifikasi varian yang keliru.",
  "The concentration field gives no separate formulation designation for this entry. A line name and packaging format are distinct from the formulation name. Assigning a concentration from a similar name elsewhere in the line could therefore identify the wrong variant.",
  "Ruangan kepekatan tidak memberikan nama formulasi khusus bagi entri ini. Nama barisan dan bentuk pembungkusan berbeza daripada penamaan formulasi. Menggunakan kepekatan item lain yang mempunyai nama serupa dalam barisan yang sama boleh menyebabkan varian tersalah dikenal pasti.",
  "Le champ de concentration n’attribue pas de désignation distincte de formule à cette entrée. Le nom de ligne et le type d’emballage sont deux informations indépendantes de l’appellation de la formule. Reprendre la concentration d’un autre article au nom proche pourrait donc conduire à identifier la mauvaise variante.",
  "El campo de concentración no da una denominación independiente de fórmula para esta entrada. El nombre de línea y el envase son datos distintos de la denominación de la fórmula. Asignar la concentración de otro artículo de nombre parecido podría llevar a identificar una variante equivocada."
 ],
 "seg": [
  "Sumber mengelompokkan varian pada segmen {s}. Segmen menjelaskan pengelompokan katalog; nama tersebut tidak merinci komposisi atau daftar bahan.",
  "The source classifies the variant in the {s} segment. This describes a catalogue grouping and does not identify an ingredient list or composition.",
  "Sumber mengelaskan varian dalam segmen {s}. Segmen menerangkan pengelasan katalog dan tidak mengenal pasti senarai ramuan atau komposisinya.",
  "La source classe la variante dans le segment « {s} ». Ce repère correspond au classement du catalogue et ne constitue ni une composition ni une liste d’ingrédients.",
  "La fuente clasifica la variante en el segmento «{s}». Esta indicación describe una agrupación del catálogo y no identifica una lista de ingredientes ni una composición."
 ],
 "noSeg": [
  "Kolom segmen tidak menetapkan kelompok pengguna tersendiri untuk entri ini. Nama varian tetap menjadi penanda untuk membedakannya dari penyajian lain dalam lini yang sama.",
  "The segment field does not assign a separate audience group to this entry. The variant name remains the reference for distinguishing it from other presentations in the same line.",
  "Ruangan segmen tidak menetapkan kumpulan pengguna tersendiri bagi entri ini. Nama varian kekal sebagai rujukan untuk membezakannya daripada persembahan lain dalam barisan sama.",
  "Le champ de segment ne définit pas de groupe de public distinct pour cette entrée. Le nom de la variante reste le repère pour la distinguer des autres présentations de la même ligne.",
  "El campo de segmento no asigna un grupo de público independiente a esta entrada. El nombre de la variante sigue siendo la referencia para distinguirla de otras presentaciones de la misma línea."
 ]
};
const labels = {
 "code": [
  "Kode katalog",
  "Catalogue code",
  "Kod katalog",
  "Code de catalogue",
  "Código de catálogo"
 ],
 "topic": [
  "Kategori",
  "Category",
  "Kategori",
  "Catégorie",
  "Categoría"
 ],
 "ref": [
  "Referensi",
  "Reference",
  "Rujukan",
  "Référence",
  "Referencia"
 ],
 "model": [
  "Penamaan sumber",
  "Source designation",
  "Nama dalam sumber",
  "Désignation source",
  "Denominación de origen"
 ],
 "visual": [
  "Ciri ilustrasi",
  "Illustration features",
  "Ciri ilustrasi",
  "Caractéristiques illustrées",
  "Rasgos de la ilustración"
 ],
 "volume": [
  "Isi",
  "Contents",
  "Kandungan",
  "Contenu",
  "Contenido"
 ],
 "concentration": [
  "Konsentrasi",
  "Concentration",
  "Kepekatan",
  "Concentration",
  "Concentración"
 ],
 "segment": [
  "Segmen",
  "Segment",
  "Segmen",
  "Segment",
  "Segmento"
 ],
 "catalog": [
  "Katalog",
  "Catalogue",
  "Katalog",
  "Catalogue",
  "Catálogo"
 ],
 "fragrance": [
  "Wewangian",
  "Fragrances",
  "Wangian",
  "Parfumerie",
  "Perfumería"
 ],
 "lab": [
  "Laboratorium",
  "Laboratory",
  "Makmal",
  "Laboratoire",
  "Laboratorio"
 ],
 "pria": [
  "pria",
  "men",
  "lelaki",
  "homme",
  "hombre"
 ],
 "wanita": [
  "wanita",
  "women",
  "wanita",
  "femme",
  "mujer"
 ],
 "unisex": [
  "uniseks",
  "unisex",
  "uniseks",
  "mixte",
  "unisex"
 ]
};
const pictureObjects = [
 [
  "kondensor",
  "kondensor",
  "condenser",
  "pemeluwap",
  "réfrigérant",
  "condensador"
 ],
 [
  "rak",
  "rak",
  "rack",
  "rak",
  "portoir",
  "gradilla"
 ],
 [
  "lubang",
  "lubang",
  "opening",
  "bukaan",
  "ouverture",
  "abertura"
 ],
 [
  "nosel",
  "nosel",
  "nozzle",
  "muncung",
  "buse",
  "boquilla"
 ],
 [
  "konektor",
  "konektor",
  "connector",
  "penyambung",
  "connecteur",
  "conector"
 ],
 [
  "kaki",
  "kaki",
  "foot",
  "kaki",
  "pied",
  "pata"
 ],
 [
  "baris",
  "baris",
  "row",
  "baris",
  "rangée",
  "fila"
 ],
 [
  "pintu",
  "pintu",
  "door",
  "pintu",
  "porte",
  "puerta"
 ],
 [
  "port",
  "port",
  "port",
  "port",
  "orifice",
  "puerto"
 ],
 [
  "tombol",
  "tombol",
  "button",
  "butang",
  "bouton",
  "botón"
 ],
 [
  "cabang",
  "cabang",
  "branch",
  "cabang",
  "embranchement",
  "derivación"
 ],
 [
  "kenop",
  "kenop",
  "knob",
  "tombol putar",
  "molette",
  "mando"
 ],
 [
  "roda",
  "roda",
  "wheel",
  "roda",
  "roue",
  "rueda"
 ],
 [
  "slot",
  "slot",
  "slot",
  "slot",
  "fente",
  "ranura"
 ],
 [
  "sumur",
  "sumur",
  "well",
  "telaga",
  "puits",
  "pocillo"
 ],
 [
  "spiral",
  "spiral",
  "spiral",
  "gegelung",
  "spirale",
  "espiral"
 ],
 [
  "pegangan gagang",
  "pegangan",
  "handle",
  "pemegang",
  "poignée",
  "mango"
 ],
 [
  "tutup",
  "tutup",
  "lid",
  "penutup",
  "couvercle",
  "tapa"
 ],
 [
  "tabung",
  "tabung",
  "tube",
  "tiub",
  "tube",
  "tubo"
 ],
 [
  "layar",
  "layar",
  "screen",
  "skrin",
  "écran",
  "pantalla"
 ],
 [
  "panel",
  "panel",
  "panel",
  "panel",
  "panneau",
  "panel"
 ],
 [
  "pelat",
  "pelat",
  "plate",
  "plat",
  "plaque",
  "placa"
 ],
 [
  "alas",
  "alas",
  "base",
  "tapak",
  "base",
  "base"
 ],
 [
  "badan bodi",
  "badan",
  "body",
  "badan",
  "corps",
  "cuerpo"
 ],
 [
  "tuas",
  "tuas",
  "lever",
  "tuil",
  "levier",
  "palanca"
 ],
 [
  "sudut",
  "sudut",
  "corner",
  "penjuru",
  "angle",
  "esquina"
 ],
 [
  "batang",
  "batang",
  "rod",
  "batang",
  "tige",
  "varilla"
 ],
 [
  "ujung",
  "ujung",
  "tip",
  "hujung",
  "extrémité",
  "extremo"
 ],
 [
  "takik lekukan",
  "lekukan",
  "recess",
  "lekukan",
  "encoche",
  "muesca"
 ],
 [
  "pipa",
  "pipa",
  "pipe",
  "paip",
  "conduite",
  "conducto"
 ],
 [
  "leher",
  "leher",
  "neck",
  "leher",
  "col",
  "cuello"
 ],
 [
  "kabel",
  "kabel",
  "cable",
  "kabel",
  "câble",
  "cable"
 ],
 [
  "bingkai",
  "bingkai",
  "frame",
  "bingkai",
  "cadre",
  "marco"
 ],
 [
  "sekrup",
  "sekrup",
  "screw",
  "skru",
  "vis",
  "tornillo"
 ],
 [
  "tangkai",
  "tangkai",
  "stem",
  "tangkai",
  "tige",
  "vástago"
 ],
 [
  "jari",
  "jari",
  "finger",
  "jari",
  "doigt",
  "dedo"
 ],
 [
  "bibir",
  "bibir",
  "rim",
  "bibir",
  "bord",
  "borde"
 ],
 [
  "kisi",
  "kisi",
  "grid",
  "kekisi",
  "grille",
  "rejilla"
 ],
 [
  "sarung tangan",
  "sarung tangan",
  "glove",
  "sarung tangan",
  "gant",
  "guante"
 ],
 [
  "klem",
  "klem",
  "clamp",
  "pengapit",
  "pince",
  "abrazadera"
 ],
 [
  "manset",
  "manset",
  "cuff",
  "manset",
  "manchette",
  "puño"
 ],
 [
  "cincin",
  "cincin",
  "ring",
  "gelang",
  "anneau",
  "anillo"
 ],
 [
  "piringan cakram",
  "cakram",
  "disc",
  "cakera",
  "disque",
  "disco"
 ],
 [
  "vial",
  "vial",
  "vial",
  "vial",
  "fiole",
  "vial"
 ],
 [
  "sumbat",
  "sumbat",
  "stopper",
  "penyumbat",
  "bouchon",
  "tapón"
 ],
 [
  "baki",
  "baki",
  "tray",
  "dulang",
  "plateau",
  "bandeja"
 ],
 [
  "ceruk",
  "ceruk",
  "recess",
  "lekuk",
  "renfoncement",
  "hueco"
 ],
 [
  "baut",
  "baut",
  "bolt",
  "bolt",
  "boulon",
  "perno"
 ],
 [
  "rol",
  "rol",
  "roller",
  "penggelek",
  "rouleau",
  "rodillo"
 ],
 [
  "engsel",
  "engsel",
  "hinge",
  "engsel",
  "charnière",
  "bisagra"
 ],
 [
  "bukaan",
  "bukaan",
  "opening",
  "bukaan",
  "ouverture",
  "abertura"
 ],
 [
  "sirip",
  "sirip",
  "fin",
  "sirip",
  "ailette",
  "aleta"
 ],
 [
  "ruas",
  "ruas",
  "section",
  "ruas",
  "section",
  "sección"
 ],
 [
  "ruang",
  "ruang",
  "chamber",
  "ruang",
  "chambre",
  "cámara"
 ],
 [
  "nampan",
  "nampan",
  "tray",
  "dulang",
  "plateau",
  "bandeja"
 ],
 [
  "jarum",
  "jarum",
  "needle",
  "jarum",
  "aiguille",
  "aguja"
 ],
 [
  "lengan",
  "lengan",
  "arm",
  "lengan",
  "bras",
  "brazo"
 ],
 [
  "pijakan",
  "pijakan",
  "footrest",
  "tempat pijak",
  "repose-pieds",
  "reposapiés"
 ],
 [
  "tingkat",
  "tingkat",
  "tier",
  "tingkat",
  "niveau",
  "nivel"
 ],
 [
  "saluran",
  "saluran",
  "channel",
  "saluran",
  "canal",
  "canal"
 ],
 [
  "garis",
  "garis",
  "line",
  "garis",
  "ligne",
  "línea"
 ],
 [
  "bilah",
  "bilah",
  "blade",
  "bilah",
  "lame",
  "hoja"
 ],
 [
  "sambungan",
  "sambungan",
  "fitting",
  "penyambung",
  "raccord",
  "racor"
 ],
 [
  "tab",
  "tab",
  "tab",
  "tab",
  "languette",
  "pestaña"
 ]
];
const appearanceWords = [
 [
  "ulir berulir",
  "berulir",
  "threaded",
  "berulir",
  "filetage",
  "rosca"
 ],
 [
  "bergaris",
  "bergaris",
  "striped",
  "berjalur",
  "rayures",
  "rayas"
 ],
 [
  "beralur",
  "beralur",
  "grooved",
  "beralur",
  "rainures",
  "ranuras"
 ],
 [
  "berputar",
  "berputar",
  "rotating",
  "berputar",
  "rotation",
  "giro"
 ],
 [
  "vertikal tegak",
  "tegak",
  "upright",
  "tegak",
  "orientation verticale",
  "orientación vertical"
 ],
 [
  "miring",
  "miring",
  "inclined",
  "condong",
  "inclinaison",
  "inclinación"
 ],
 [
  "horizontal mendatar",
  "mendatar",
  "horizontal",
  "mendatar",
  "orientation horizontale",
  "orientación horizontal"
 ],
 [
  "tirus meruncing",
  "tirus",
  "tapered",
  "menirus",
  "forme effilée",
  "forma ahusada"
 ],
 [
  "panjang",
  "panjang",
  "long",
  "panjang",
  "grande longueur",
  "gran longitud"
 ],
 [
  "pendek",
  "pendek",
  "short",
  "pendek",
  "faible longueur",
  "poca longitud"
 ],
 [
  "kecil",
  "kecil",
  "small",
  "kecil",
  "petite taille",
  "tamaño pequeño"
 ],
 [
  "lebar",
  "lebar",
  "wide",
  "lebar",
  "grande largeur",
  "gran anchura"
 ],
 [
  "ramping",
  "ramping",
  "slender",
  "langsing",
  "profil élancé",
  "perfil esbelto"
 ],
 [
  "tebal",
  "tebal",
  "thick",
  "tebal",
  "forte épaisseur",
  "gran espesor"
 ],
 [
  "tipis",
  "tipis",
  "thin",
  "nipis",
  "faible épaisseur",
  "poco espesor"
 ],
 [
  "berengsel",
  "berengsel",
  "hinged",
  "berengsel",
  "charnière",
  "bisagra"
 ],
 [
  "persegi panjang",
  "persegi panjang",
  "rectangular",
  "segi empat tepat",
  "rectangle",
  "rectángulo"
 ],
 [
  "berbentuk U",
  "bentuk U",
  "U-shaped",
  "bentuk U",
  "forme en U",
  "forma de U"
 ],
 [
  "berbentuk T",
  "bentuk T",
  "T-shaped",
  "bentuk T",
  "forme en T",
  "forma de T"
 ],
 [
  "berbentuk L",
  "bentuk L",
  "L-shaped",
  "bentuk L",
  "forme en L",
  "forma de L"
 ],
 [
  "berbentuk Y",
  "bentuk Y",
  "Y-shaped",
  "bentuk Y",
  "forme en Y",
  "forma de Y"
 ],
 [
  "berbentuk V",
  "bentuk V",
  "V-shaped",
  "bentuk V",
  "forme en V",
  "forma de V"
 ],
 [
  "sejajar",
  "sejajar",
  "parallel",
  "selari",
  "parallèle",
  "paralelo"
 ],
 [
  "berjajar",
  "berjajar",
  "aligned",
  "berjajar",
  "alignement",
  "alineación"
 ],
 [
  "berujung kerucut",
  "ujung kerucut",
  "conical tip",
  "hujung kon",
  "extrémité conique",
  "extremo cónico"
 ],
 [
  "berpori",
  "berpori",
  "porous",
  "berliang",
  "porosité visible",
  "porosidad visible"
 ],
 [
  "fleksibel lentur",
  "lentur",
  "flexible",
  "lentur",
  "souple",
  "flexible"
 ]
];
const principles = [
 [
  "^kondensor",
  "Pada kondensor, permukaan pertukaran panas memisahkan lintasan yang mengalami pendinginan dari lingkungan atau lintasan pendinginnya.",
  "A condenser provides a heat-transfer surface between the path being cooled and its surroundings or a separate cooling path.",
  "Pemeluwap mempunyai permukaan pemindahan haba antara laluan yang disejukkan dengan persekitaran atau laluan penyejuk.",
  "Un réfrigérant dispose d’une surface d’échange thermique entre le trajet refroidi et le milieu ou circuit de refroidissement.",
  "Un condensador dispone de una superficie de intercambio térmico entre el trayecto enfriado y el entorno o circuito de refrigeración."
 ],
 [
  "^rak (tabung|mikro|pipet|vial)",
  "Pada rak ini, jarak antarposisi dan bentuk penopang menentukan bagaimana beberapa unit tersusun tanpa saling menumpuk.",
  "In this rack, spacing between positions and support shape determine how several items sit side by side.",
  "Pada rak ini, jarak antara kedudukan dan bentuk penyokong menentukan susunan beberapa unit bersebelahan.",
  "Sur ce portoir, l’espacement et la forme des appuis déterminent la disposition des articles côte à côte.",
  "En esta gradilla, la separación y la forma de los apoyos determinan cómo se disponen varias piezas una junto a otra."
 ],
 [
  "^tabung sentrifus",
  "Tabung sentrifus mempunyai bagian badan untuk menampung sampel serta profil dasar yang membedakan varian dan dudukannya.",
  "A centrifuge tube has a sample-holding body and a base profile that helps distinguish variants and their holders.",
  "Tiub empar mempunyai badan untuk memuatkan sampel dan bentuk dasar yang membezakan varian serta pemegangnya.",
  "Un tube à centrifuger comprend un corps de réception de l’échantillon et un fond dont le profil distingue les variantes et leurs supports.",
  "Un tubo de centrífuga tiene un cuerpo para la muestra y un perfil de fondo que distingue las variantes y sus soportes."
 ],
 [
  "^labu (ukur|volumetrik)",
  "Pada labu volumetrik, nama alat merujuk pada volume rujukan. Penanda pada leher berbeda fungsinya dari satuan ukuran luar labu.",
  "For a volumetric flask, the designation refers to a reference volume. A mark on the neck serves a different purpose from an external dimension.",
  "Pada kelalang volumetrik, nama alat merujuk isi padu rujukan. Tanda pada leher berlainan fungsinya daripada ukuran luar kelalang.",
  "Dans une fiole jaugée, le nom renvoie à un volume de référence. Le trait du col remplit un rôle distinct des dimensions extérieures.",
  "En un matraz aforado, el nombre alude al volumen de referencia. La marca del cuello cumple una función distinta de las dimensiones exteriores."
 ],
 [
  "^labu erlenmeyer",
  "Profil kerucut dan leher yang lebih sempit membedakan bentuk Erlenmeyer dari gelas beker berdinding lurus.",
  "The conical body and narrower neck distinguish the Erlenmeyer shape from a straight-sided beaker.",
  "Badan berbentuk kon dan leher lebih sempit membezakan bentuk Erlenmeyer daripada bikar berdinding lurus.",
  "Le corps conique et le col plus étroit distinguent l’Erlenmeyer d’un bécher à parois droites.",
  "El cuerpo cónico y el cuello más estrecho distinguen el matraz Erlenmeyer de un vaso de paredes rectas."
 ],
 [
  "^(pipet|mikropipet)\\b",
  "Pada pipet, bagian pengambil atau pengantar cairan berbeda dari badan yang digenggam. Nama lengkap membantu membedakan pipet utuh dari aksesori khusus pipet.",
  "For a pipette, the liquid-contact part and the body held by the user serve different roles. The full name helps distinguish an entire pipette from its accessories.",
  "Pada pipet, bahagian yang bersentuhan dengan cecair berlainan peranan daripada badan yang dipegang. Nama penuh membezakan pipet lengkap daripada aksesori.",
  "Sur une pipette, la partie en contact avec le liquide et le corps tenu en main ont des rôles distincts. Le nom complet différencie la pipette entière de ses accessoires.",
  "En una pipeta, la parte en contacto con el líquido y el cuerpo que se sujeta cumplen funciones distintas. El nombre completo la distingue de sus accesorios."
 ],
 [
  "^selang\\b",
  "Kelenturan jalur dan ukuran ujung merupakan ciri yang berbeda. Foto selang yang digulung menunjukkan cara penataan, bukan panjang total dalam kemasan.",
  "Flexibility and end size are distinct properties. A coil in the image shows an arrangement, rather than the total length in the package.",
  "Kelenturan laluan dan saiz hujung ialah ciri berlainan. Gegelung dalam gambar menunjukkan susunan dan bukan panjang keseluruhan dalam bungkusan.",
  "La souplesse et la dimension d’extrémité sont deux propriétés distinctes. Un tuyau enroulé dans l’image n’indique pas la longueur du conditionnement.",
  "La flexibilidad y el tamaño del extremo son propiedades distintas. Una manguera enrollada en la imagen no indica la longitud total del envase."
 ],
 [
  "^botol\\b",
  "Badan botol menampung isi, sedangkan leher menyediakan bukaan serta bidang pertemuan dengan penutup. Ukuran leher tidak sama dengan kapasitas badan.",
  "The bottle body contains the contents, while the neck forms the opening and the interface with the closure. Neck size is separate from body capacity.",
  "Badan botol menampung kandungan, manakala leher membentuk bukaan dan tempat sentuhan penutup. Saiz leher berbeza daripada kapasiti badan.",
  "Le corps reçoit le contenu tandis que le col forme l’ouverture et la portée de la fermeture. La dimension du col est indépendante de la capacité du corps.",
  "El cuerpo recibe el contenido, mientras que el cuello forma la abertura y la unión con el cierre. El diámetro del cuello es distinto de la capacidad del cuerpo."
 ],
 [
  "^troli\\b",
  "Troli menyediakan struktur bergerak untuk menempatkan barang. Luas permukaan, jarak antartingkat dan susunan roda merupakan tiga ciri pembeda.",
  "A trolley provides a mobile structure for items. Surface area, shelf spacing and wheel arrangement distinguish configurations.",
  "Troli menyediakan struktur bergerak untuk menempatkan barang. Luas permukaan, jarak antara tingkat dan susunan roda membezakan konfigurasi.",
  "Un chariot fournit une structure mobile pour les articles. La surface utile, l’écartement des niveaux et la disposition des roues différencient les configurations.",
  "Un carro proporciona una estructura móvil para los artículos. La superficie útil, la distancia entre niveles y la disposición de las ruedas distinguen las configuraciones."
 ],
 [
  "^klem\\b",
  "Klem memiliki bagian yang memegang serta bagian yang bertumpu pada penyangganya. Bentuk rahang membantu membedakan benda yang dapat dipegang.",
  "A clamp has a gripping part and a supporting attachment. Jaw shape helps distinguish the forms it can hold.",
  "Pengapit mempunyai bahagian pencengkam dan sambungan pada penyokong. Bentuk rahang membezakan bentuk yang dapat dipegang.",
  "Une pince de fixation possède une partie de préhension et une liaison au support. La forme des mors distingue les profils à maintenir.",
  "Una abrazadera tiene una parte de sujeción y otra de fijación al soporte. La forma de las mordazas distingue los perfiles que puede sujetar."
 ],
 [
  "^corong\\b",
  "Bukaan masuk yang lebar dan bagian keluar yang lebih sempit merupakan dua bagian corong. Fungsi tambahan mengikuti jenis corong pada namanya.",
  "The broad inlet and narrower outlet are distinct parts of a funnel. Additional functions depend on the particular funnel type in the designation.",
  "Bukaan masuk yang luas dan saluran keluar yang sempit ialah bahagian berlainan pada corong. Fungsi tambahan bergantung pada jenis corong yang dinyatakan.",
  "L’entrée large et la sortie plus étroite constituent deux parties distinctes d’un entonnoir. Les fonctions supplémentaires dépendent du type indiqué.",
  "La entrada ancha y la salida más estrecha son dos partes distintas de un embudo. Las funciones adicionales dependen del tipo indicado."
 ],
 [
  "^cawan petri",
  "Cawan Petri memberi bidang dasar yang luas dibandingkan tingginya. Diameter luar cawan, luas bidang dasar dan tinggi dinding merupakan ukuran terpisah.",
  "A Petri dish has a broad base relative to its height. Outer diameter, base area and wall height are separate dimensions.",
  "Piring Petri mempunyai dasar luas berbanding tingginya. Diameter luar, luas dasar dan tinggi dinding ialah ukuran tersendiri.",
  "Une boîte de Petri possède une base large par rapport à sa hauteur. Diamètre extérieur, aire du fond et hauteur de paroi sont des dimensions distinctes.",
  "Una placa de Petri presenta una base ancha respecto a su altura. El diámetro exterior, el área de la base y la altura de pared son dimensiones distintas."
 ],
 [
  "^(mikroskop|lup)\\b",
  "Bidang yang dapat diamati bergantung pada sistem optik lengkap. Nama alat, dudukan dan aksesori optiknya perlu dibedakan ketika membandingkan dua konfigurasi.",
  "The field that can be observed depends on the complete optical system. Instrument, mount and optical accessory names distinguish configurations.",
  "Medan yang dapat diperhatikan bergantung pada sistem optik lengkap. Nama alat, pelekap dan aksesori optik membezakan konfigurasi.",
  "Le champ observable dépend du système optique complet. Le nom de l’instrument, de la monture et de l’accessoire optique distingue les configurations.",
  "El campo observable depende del sistema óptico completo. Los nombres del instrumento, la montura y el accesorio óptico distinguen las configuraciones."
 ],
 [
  "^sarung tangan\\b",
  "Pada sarung tangan, bagian jari, telapak dan manset memiliki letak serta bentuk berbeda. Panjang manset merupakan ukuran terpisah dari ukuran telapak.",
  "In a glove the fingers, palm and cuff occupy different positions. Cuff length is a separate measurement from palm size.",
  "Pada sarung tangan, jari, tapak dan manset berada di kedudukan berlainan. Panjang manset ialah ukuran tersendiri daripada saiz tapak tangan.",
  "Les doigts, la paume et la manchette d’un gant occupent des positions distinctes. La longueur de manchette se distingue de la taille de paume.",
  "En un guante, los dedos, la palma y el puño ocupan posiciones diferentes. La longitud del puño es una medida distinta del tamaño de la palma."
 ],
 [
  "^p[aou]mpa\\b",
  "Nama pompa merujuk pada bagian yang menghasilkan perpindahan aliran. Kepala, selang dan aksesori yang berkaitan dapat memiliki referensi tersendiri.",
  "A pump designation refers to the part responsible for moving a fluid. Its head, tubing and related accessories can have their own references.",
  "Nama pam merujuk bahagian yang menggerakkan bendalir. Kepala, hos dan aksesori yang berkaitan boleh mempunyai rujukan tersendiri.",
  "Le nom de la pompe renvoie à la partie qui assure le déplacement du fluide. La tête, les tuyaux et les accessoires peuvent avoir leurs propres références.",
  "El nombre de la bomba se refiere a la parte que desplaza el fluido. El cabezal, las mangueras y los accesorios pueden tener sus propias referencias."
 ],
 [
  "^(cincin|gasket|paking|segel)\\b",
  "Untuk komponen berbentuk cincin atau segel, diameter dalam, diameter luar dan tebal penampang mempunyai arti berbeda dalam identifikasi ukuran.",
  "For a ring or seal, inside diameter, outside diameter and cross-section thickness describe different aspects of its size.",
  "Bagi gelang atau pengedap, diameter dalam, diameter luar dan ketebalan keratan rentas menerangkan ukuran yang berbeza.",
  "Pour un anneau ou un joint, le diamètre intérieur, le diamètre extérieur et l’épaisseur de section décrivent des dimensions différentes.",
  "En un anillo o junta, el diámetro interior, el exterior y el espesor de sección describen dimensiones distintas."
 ],
 [
  "^(kertas saring|saringan|ayakan)\\b",
  "Bentuk bingkai atau tepi media tidak menetapkan ukuran setiap bukaan. Penamaan bahan dan pengelompokan ukuran bukaan membantu membedakan varian.",
  "The shape of a frame or medium edge does not establish its aperture size. Material designation and aperture class help distinguish variants.",
  "Bentuk bingkai atau tepi medium tidak menentukan saiz bukaan. Nama bahan dan kelas bukaan membantu membezakan varian.",
  "La forme du cadre ou du bord du milieu ne détermine pas l’ouverture. Le matériau et la classe d’ouverture distinguent les variantes.",
  "La forma del marco o del borde no determina el tamaño de abertura. El material y la clase de abertura distinguen las variantes."
 ],
 [
  "^(kabel|konektor)\\b",
  "Bentuk kedua ujung dan susunan titik kontak merupakan ciri berbeda. Kesamaan warna pelapis hanya menjadi petunjuk visual.",
  "End shapes and contact arrangements are separate identifiers. A matching jacket colour provides only a visual clue.",
  "Bentuk hujung dan susunan sesentuh ialah ciri pengecaman berlainan. Warna pelapik yang sama hanya memberikan petunjuk visual.",
  "La forme des extrémités et la disposition des contacts sont deux repères distincts. Une même couleur de gaine reste un indice visuel.",
  "La forma de los extremos y la disposición de los contactos son identificadores distintos. Un color de revestimiento similar solo es una pista visual."
 ]
];
const localTerms = [
 [
  "\\bperawatan tubuh\\b",
  "perawatan tubuh",
  "body care",
  "penjagaan badan",
  "soin corporel",
  "cuidado corporal"
 ],
 [
  "\\bpembersih\\b",
  "pembersih",
  "cleanser",
  "pencuci",
  "nettoyant",
  "limpiador"
 ],
 [
  "\\blosion\\b",
  "losion",
  "lotion",
  "losen",
  "lotion",
  "loción"
 ],
 [
  "\\bkrim\\b",
  "krim",
  "cream",
  "krim",
  "crème",
  "crema"
 ],
 [
  "\\b(?:botol reguler|regular bottle)\\b",
  "botol reguler",
  "regular bottle",
  "botol biasa",
  "flacon standard",
  "frasco estándar"
 ],
 [
  "\\b(?:broken seal|segel rusak)\\b",
  "segel rusak",
  "damaged seal",
  "pengedap rosak",
  "scellé endommagé",
  "precinto dañado"
 ],
 [
  "\\b(?:broken box|kotak rusak)\\b",
  "kotak rusak",
  "damaged carton",
  "kotak rosak",
  "étui endommagé",
  "caja dañada"
 ],
 [
  "\\b(?:for (?:women|ladies)|untuk wanita)\\b",
  "untuk wanita",
  "for women",
  "untuk wanita",
  "pour femme",
  "para mujer"
 ],
 [
  "\\b(?:for men|untuk pria)\\b",
  "untuk pria",
  "for men",
  "untuk lelaki",
  "pour homme",
  "para hombre"
 ],
 [
  "\\b(?:for unisex|untuk unisex)\\b",
  "uniseks",
  "unisex",
  "uniseks",
  "mixte",
  "unisex"
 ],
 [
  "\\b(?:vial / sample|vial sampel)\\b",
  "vial sampel",
  "sample vial",
  "vial sampel",
  "fiole échantillon",
  "vial de muestra"
 ],
 [
  "\\b(?:gift set|set hadiah)\\b",
  "set hadiah",
  "gift set",
  "set hadiah",
  "coffret cadeau",
  "estuche de regalo"
 ],
 [
  "\\b(?:miniatur|miniature)\\b",
  "miniatur",
  "miniature",
  "miniatur",
  "miniature",
  "miniatura"
 ],
 [
  "\\b(?:decant|dekant)\\b",
  "dekant",
  "decant",
  "dekant",
  "décant",
  "decant"
 ],
 [
  "\\btester\\b",
  "tester",
  "tester",
  "penguji wangian",
  "testeur",
  "probador"
 ],
 [
  "\\b(?:varian|variant)\\b",
  "varian",
  "variant",
  "varian",
  "variante",
  "variante"
 ],
 [
  "\\b(?:segel|sealed)\\b",
  "segel",
  "sealed",
  "berpengedap",
  "scellé",
  "precintado"
 ],
 [
  "\\b(?:produk|product)\\b",
  "produk",
  "product",
  "produk",
  "produit",
  "producto"
 ],
 [
  "\\bpria\\b",
  "pria",
  "men",
  "lelaki",
  "homme",
  "hombre"
 ],
 [
  "\\bwanita\\b",
  "wanita",
  "women",
  "wanita",
  "femme",
  "mujer"
 ],
 [
  "\\b(?:unisex|uniseks)\\b",
  "uniseks",
  "unisex",
  "uniseks",
  "mixte",
  "unisex"
 ],
 [
  "\\b(?:parfum pria|men's fragrance)\\b",
  "parfum pria",
  "men's fragrance",
  "wangian lelaki",
  "parfum masculin",
  "perfume masculino"
 ],
 [
  "\\bbody mist\\b",
  "semprotan tubuh",
  "body mist",
  "semburan badan",
  "brume corporelle",
  "bruma corporal"
 ],
 [
  "\\bhair mist\\b",
  "semprotan rambut",
  "hair mist",
  "semburan rambut",
  "brume capillaire",
  "bruma capilar"
 ],
 [
  "\\btravel size\\b",
  "ukuran perjalanan",
  "travel size",
  "saiz perjalanan",
  "format voyage",
  "tamaño de viaje"
 ],
 [
  "\\btravel spray\\b",
  "semprotan perjalanan",
  "travel spray",
  "semburan perjalanan",
  "vaporisateur de voyage",
  "pulverizador de viaje"
 ],
 [
  "\\bdeodorant stick\\b",
  "deodoran stik",
  "deodorant stick",
  "deodoran stik",
  "déodorant en stick",
  "desodorante en barra"
 ],
 [
  "\\bshower gel\\b",
  "gel mandi",
  "shower gel",
  "gel mandian",
  "gel douche",
  "gel de ducha"
 ],
 [
  "\\bbody shower\\b",
  "produk mandi",
  "bath product",
  "produk mandian",
  "produit pour le bain",
  "producto de baño"
 ],
 [
  "\\bcewek\\b",
  "wanita",
  "women",
  "wanita",
  "femme",
  "mujer"
 ],
 [
  "\\b(?:botol decant parfum atomizer / tempat botol parfum|botol dekant parfum atomizer / tempat botol parfum)\\b",
  "botol atomizer untuk dekant parfum",
  "fragrance decant atomizer bottle",
  "botol pengabus untuk dekant wangian",
  "flacon vaporisateur pour décant",
  "frasco atomizador para decant de perfume"
 ],
 [
  "\\b(?:dekant|decant|décant) parfum (?!(?:eau|de))",
  "dekant parfum ",
  "fragrance decant ",
  "dekant wangian ",
  "décant de parfum ",
  "decant de perfume "
 ]
];
const visualLocales = ['id','en','ms','fr','es'];
const visualFeatures = [
  ["vessel", /(?:vial|tabung) kaca bening/i, ["vial kaca bening","a clear glass vial","vial kaca jernih","un flacon échantillon en verre transparent","un vial de vidrio transparente"]],
  ["vessel", /(?:botol|badan) kaca (?:berbentuk )?persegi panjang/i, ["botol kaca berpenampang persegi panjang","a rectangular glass bottle","botol kaca berbentuk segi empat tepat","un flacon rectangulaire en verre","un frasco rectangular de vidrio"]],
  ["vessel", /botol kaca (?:berbentuk )?oval/i, ["botol kaca oval","an oval glass bottle","botol kaca bujur","un flacon ovale en verre","un frasco ovalado de vidrio"]],
  ["vessel", /(?:botol|badan) kaca buram/i, ["badan botol kaca buram","a frosted glass bottle body","badan botol kaca kabur","un corps de flacon en verre dépoli","un cuerpo de vidrio esmerilado"]],
  ["vessel", /(?:botol|badan) kaca bening/i, ["badan botol kaca bening","a clear glass bottle body","badan botol kaca jernih","un corps de flacon en verre transparent","un cuerpo de vidrio transparente"]],
  ["vessel", /botol kaca ramping/i, ["botol kaca ramping","a slim glass bottle","botol kaca yang langsing","un flacon fin en verre","un frasco estrecho de vidrio"]],
  ["vessel", /wadah silinder (?:berwarna )?putih gading/i, ["wadah silinder putih gading","an ivory cylindrical container","bekas silinder berwarna gading","un contenant cylindrique couleur ivoire","un envase cilíndrico de color marfil"]],
  ["vessel", /wadah silinder hitam/i, ["wadah silinder hitam","a black cylindrical container","bekas silinder hitam","un contenant cylindrique noir","un envase cilíndrico negro"]],
  ["spray", /kepala semprot (?:berwarna )?hitam/i, ["kepala semprot hitam","a black spray head","kepala semburan hitam","un pulvérisateur noir","un pulverizador negro"]],
  ["spray", /kepala semprot (?:berwarna )?putih/i, ["kepala semprot putih","a white spray head","kepala semburan putih","un pulvérisateur blanc","un pulverizador blanco"]],
  ["spray", /kepala semprot (?:berwarna )?perak/i, ["kepala semprot berwarna perak","a silver-coloured spray head","kepala semburan berwarna perak","un pulvérisateur argenté","un pulverizador plateado"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?hitam (?:doff|matte)/i, ["tutup hitam dof","a matte black cap","penutup hitam kusam","un bouchon noir mat","un tapón negro mate"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?hitam mengilap/i, ["tutup hitam mengilap","a glossy black cap","penutup hitam berkilat","un bouchon noir brillant","un tapón negro brillante"]],
  ["cap", /(?:ber)?tutup silinder (?:berwarna )?hitam/i, ["tutup silinder hitam","a black cylindrical cap","penutup silinder hitam","un bouchon cylindrique noir","un tapón cilíndrico negro"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?hitam/i, ["tutup hitam","a black cap","penutup hitam","un bouchon noir","un tapón negro"]],
  ["cap", /(?:ber)?tutup silinder (?:berwarna )?perak/i, ["tutup silinder berwarna perak","a silver-coloured cylindrical cap","penutup silinder berwarna perak","un bouchon cylindrique argenté","un tapón cilíndrico plateado"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?perak/i, ["tutup berwarna perak","a silver-coloured cap","penutup berwarna perak","un bouchon argenté","un tapón plateado"]],
  ["cap", /(?:ber)?tutup logam mengilap/i, ["tutup logam mengilap","a polished metal cap","penutup logam berkilat","un bouchon en métal brillant","un tapón de metal brillante"]],
  ["label", /label (?:kertas )?(?:berwarna )?putih/i, ["label putih","a white label","label putih","une étiquette blanche","una etiqueta blanca"]]
];
const visualIntro = ["Ilustrasi kemasan menampilkan {}.","The packaging illustration shows {}.","Ilustrasi pembungkusan menunjukkan {}.","L’illustration de l’emballage montre {}.","La ilustración del envase muestra {}."];
const visualConjunction = [" dan "," and "," dan "," et "," y "];
const visualSupplier = ["Bentuk vial mengacu pada kemasan decant {}.","The vial follows the design of the {} decant container.","Bentuk vial mengikut pembungkusan decant {}.","La forme du flacon reprend le conditionnement des échantillons transvasés de {}.","La forma del vial sigue el envase que {} utiliza para sus muestras trasvasadas."];
const visualCorrection = ["Konsentrasi varian ini adalah Extrait de Parfum. Ilustrasi masih memakai label EDP.","This variant has the Extrait de Parfum concentration. The illustration still carries an EDP label.","Varian ini mempunyai kepekatan Extrait de Parfum. Ilustrasi masih memaparkan label EDP.","Cette variante porte la concentration Extrait de Parfum. L’illustration porte encore la mention EDP.","Esta variante tiene la concentración Extrait de Parfum. La ilustración todavía muestra la indicación EDP."];
function perfumeVisual(visual, lang, status = '', visualType = '') {
  if (!visual) return '';
  const locale = visualLocales.indexOf(lang);
  if (locale < 0) return '';
  const features = new Map();
  for (const [part, pattern, labels] of visualFeatures) {
    if (!features.has(part) && pattern.test(visual)) features.set(part, labels[locale]);
  }
  const words = Array.from(features.values());
  const lines = [];
  if (words.length) {
    const phrase = words.length === 1 ? words[0] : words.slice(0, -1).join(', ') + visualConjunction[locale] + words[words.length - 1];
    lines.push(visualIntro[locale].replace('{}', phrase));
  }
  const source = /vial decant (Gudang Parfum Impor|Klik ETC)$/i.exec(visualType);
  if (source) lines.push(visualSupplier[locale].replace('{}', source[1]));
  if (status === 'Gambar perlu koreksi label') lines.push(visualCorrection[locale]);
  return lines.join(' ');
}

const allLocales = ['id','en','ms','fr','es'];
const localeIndex = lang => Math.max(0, allLocales.indexOf(lang));
const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
const escRe = text => text.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');
const interpolate = (template, fields) => template.replace(/\{(\w+)\}/g, (_, key) => fields[key] ?? '');
const blocks = Object.entries(specifics).sort((a,b) => b[0].length - a[0].length);
const lookupTerms = localTerms.map(([pattern, ...variants]) => [new RegExp(pattern, 'gi'), variants]);
const classPatterns = entries => entries.map(([terms, ...text]) => {
  const tokens = terms === 'persegi panjang' ? [terms] : terms.toLowerCase().split(' ');
  const pattern = new RegExp('(?:^|[^a-z0-9])(?:' + tokens.map(escRe).join('|') + ')(?=$|[^a-z0-9])', 'i');
  return {pattern, text};
});
const traitPatterns = classPatterns(traits);
const modifierPatterns = classPatterns(modifiers);
const formatProfile = {
  'Decant':'decant','Botol Reguler':'regular','Tester':'tester','Vial / Sample':'sample',
  'Miniatur':'mini','Gift Set':'set','Bundle':'set','Segel Rusak':'condition','Kotak Rusak':'condition',
  'Body Mist':'mist','Hair Mist':'mist','Aksesoris':'accessory','Deodoran':'deodorant'
};
const norm = input => clean(input).toLowerCase();
const quantities = Object.freeze({satu:1,sebuah:1,dua:2,tiga:3,empat:4,lima:5,enam:6,tujuh:7,delapan:8,sembilan:9,sepuluh:10,sebelas:11,'dua belas':12,'lima belas':15,empatbelas:14,sepasang:2});
const positions = {
 atas:['atas','top','atas','haut','arriba'],bawah:['bawah','bottom','bawah','bas','abajo'],kiri:['kiri','left','kiri','gauche','izquierda'],kanan:['kanan','right','kanan','droite','derecha'],depan:['depan','front','depan','avant','delante'],belakang:['belakang','back','belakang','arrière','detrás'],tengah:['tengah','centre','tengah','centre','centro'],dalam:['dalam','inside','dalam','intérieur','interior'],luar:['luar','outside','luar','extérieur','exterior'],samping:['samping','side','sisi','côté','lateral']
};
const visualLabels = [
 ['Ciri yang tampak','Visible features','Ciri yang kelihatan','Caractéristiques visibles','Rasgos visibles'],
 ['letak','position','kedudukan','position','posición'],
 ['Rincian bagian pada ilustrasi','Parts shown in the illustration','Butiran bahagian dalam ilustrasi','Détails des pièces illustrées','Detalles de las piezas ilustradas']
];
const phraseKeys = new Set(['persegi panjang','sarung tangan','berujung kerucut']);
const splitAliases = s => phraseKeys.has(s) || s.startsWith('berbentuk ') ? [s.toLowerCase()] : s.toLowerCase().split(' ');
const lookupMap = rows => new Map(rows.flatMap(([terms,...values]) => splitAliases(terms).map(alias=>[alias,values])));
const partNames = lookupMap(pictureObjects);
const propertyNames = lookupMap([...traits.slice(0,21),...traits.slice(-5),...appearanceWords]);
const partRx = [...partNames.keys()].sort((a,b)=>b.length-a.length).map(escRe).join('|');
const propertyRx = [...propertyNames.keys()].sort((a,b)=>b.length-a.length).map(escRe).join('|');
const numberRx = Object.keys(quantities).sort((a,b)=>b.length-a.length).map(escRe).join('|');
const picturedRx = new RegExp('\\b(?:('+numberRx+'|[1-9]\\d?)\\s+)?('+partRx+')\\b','gi');
const attachedProperty = new RegExp('^\\s+(?:(?:berwarna|berbentuk)\\s+)?('+propertyRx+')\\b','i');
const attachedPosition = /^(?:\s+(?:yang|terletak|berada|terpasang|tampak)){0,2}\s+(?:di|pada)\s+(?:(?:bagian|sisi|ujung)\s+)?(atas|bawah|kiri|kanan|depan|belakang|tengah|dalam|luar|samping)\b/i;
function labIllustration(caption, i) {
  const source = norm(caption).replace(/\b(?:tanpa|tidak ada|tidak memiliki)\s+(?:(?:bagian|adanya)\s+)?[\w-]+/gi,' ');
  const set = new Set(), details = [], matches = new Set();
  for (const hit of source.matchAll(picturedRx)) {
    const [token,quantity,noun] = hit;
    const tag = partNames.get(noun)[i];
    const num = quantities[quantity] || Number(quantity) || 0;
    let tail = source.slice(hit.index+token.length), notes=[];
    for (let n=0;n<4;n++) {
      const p=attachedProperty.exec(tail);
      if (!p) break;
      notes.push(propertyNames.get(p[1])[i]); matches.add(p[1]);
      tail=tail.slice(p[0].length);
    }
    const pos=attachedPosition.exec(tail);
    if (pos) notes.push(visualLabels[1][i]+' '+positions[pos[1]][i]);
    if (num) notes.unshift('×'+num);
    if (notes.length) {
      set.add(noun);
      details.push(tag+' ('+[...new Set(notes)].join(', ')+')');
    }
  }
  const tags = traitPatterns.filter(t=>t.pattern.test(source) && ![...set,...matches].some(x=>t.pattern.test(x))).map(t=>t.text[i]);
  const uniq = [...new Set(details)].slice(0,8);
  const rest = [...new Set(tags)].slice(0,8);
  return {all:[...uniq,...rest],text:[uniq.length && visualLabels[2][i]+': '+uniq.join('; ')+'.',rest.length && visualLabels[0][i]+': '+rest.join(', ')+'.'].filter(Boolean).join(' ')};
}

const equipmentPurposes = [
  [/^kondensor\b/i,
    'Kondensor memindahkan panas dari uap ke permukaan yang lebih dingin sehingga uap mengembun menjadi cairan. Pada desain gelas berspiral, lilitan menyediakan bidang pertukaran panas dalam ruang yang ringkas.',
    'A condenser carries heat away from vapour so that the vapour changes back into liquid on a cooler surface. In a coiled glass design, the coil provides a heat exchange surface in a compact space.',
    'Pemeluwap memindahkan haba daripada wap ke permukaan yang lebih sejuk sehingga wap bertukar menjadi cecair. Dalam reka bentuk kaca berlingkar, lingkaran menyediakan permukaan pertukaran haba dalam ruang yang padat.',
    'Un réfrigérant évacue la chaleur de la vapeur, qui se condense au contact d’une surface plus froide. Dans un modèle en verre à serpentin, les spires offrent une surface d’échange dans un espace réduit.',
    'Un condensador transfiere el calor del vapor a una superficie más fría, donde el vapor se convierte en líquido. En un diseño de vidrio con serpentín, las espiras aportan superficie de intercambio en un espacio reducido.'],
  [/^(?:rak|dudukan|penyangga) (?:mikro)?pipet\b/i,
    'Dudukan menyediakan tempat bagi pipet di antara pemakaian. Penopang untuk pipet genggam menahan bagian badan atau gagang, sedangkan rak untuk pipet panjang menyediakan titik tumpu yang sesuai dengan bentuk batang. Jarak antarposisi menentukan ruang yang tersedia bagi tiap pipet.',
    'A pipette holder gives the instrument a resting place between uses. A stand for handheld pipettes supports the body or handle, while a rack for long pipettes provides supports suited to the shaft. The spacing between positions determines how much room each pipette has.',
    'Pemegang menyediakan tempat untuk pipet antara penggunaan. Pemegang pipet tangan menyokong badan atau pemegang alat, manakala rak untuk pipet panjang mempunyai titik sokongan yang sesuai dengan batangnya. Jarak antara kedudukan menentukan ruang bagi setiap pipet.',
    'Un portoir accueille les pipettes entre deux utilisations. Un support pour pipettes manuelles soutient le corps ou la poignée, tandis qu’un râtelier pour pipettes longues offre des appuis adaptés à leur tige. L’écartement des emplacements détermine la place disponible pour chacune.',
    'Un soporte proporciona un lugar donde dejar la pipeta entre usos. El soporte para pipetas de mano sostiene el cuerpo o la empuñadura, mientras que una gradilla para pipetas largas ofrece puntos de apoyo para el vástago. La separación entre posiciones determina el espacio disponible para cada una.'],
  [/^(?:rak|dudukan|penyangga) (?:mikro)?(?:tabung|vial)\b/i,
    'Rak menjaga wadah tetap pada posisi masing-masing. Diameter lubang memengaruhi kecocokan dengan badan wadah, sedangkan jarak pusat antarlubang menentukan ruang untuk tutup dan jari saat wadah diambil.',
    'The rack keeps the containers in individual positions. The diameter of each opening determines which container bodies fit. Centre-to-centre spacing determines the clearance for caps and for grasping an individual container.',
    'Rak mengekalkan bekas pada kedudukan masing-masing. Diameter bukaan menentukan saiz badan bekas yang sesuai. Jarak antara pusat bukaan menentukan ruang untuk penutup dan jari ketika mengambil bekas.',
    'Le portoir maintient chaque récipient à sa place. Le diamètre des ouvertures détermine quels corps de récipient peuvent y entrer. L’entraxe détermine l’espace disponible pour les bouchons et pour saisir un récipient.',
    'La gradilla mantiene cada recipiente en su posición. El diámetro de los orificios determina qué cuerpos encajan. La distancia entre los centros determina cuánto espacio queda para los tapones y para sujetar un recipiente.'],
  [/^(tutup|penutup|segel|sumbat)\b/i,
    'Bagian penutup berpasangan dengan bukaan atau bidang tepi komponen lain. Dua penutup yang tampak sama lebar dapat memiliki profil tepi, ulir, atau cara duduk yang berbeda. Kecocokan bergantung pada bentuk kedua permukaan yang bertemu.',
    'The closure mates with an opening or rim on another component. Two covers of similar apparent width can differ in edge profile, thread or the way they seat. Fit depends on the shape of the two surfaces that meet.',
    'Penutup berpasangan dengan bukaan atau bibir pada komponen lain. Dua penutup yang kelihatan sama lebar boleh berbeza dari segi profil tepi, ulir atau cara penutup terletak pada bukaan. Keserasian bergantung pada bentuk kedua-dua permukaan yang bertemu.',
    'La fermeture se place sur une ouverture ou sur le bord d’une autre pièce. Deux couvercles de largeur apparemment voisine peuvent différer par le profil du bord, le filetage ou la portée. Leur compatibilité dépend des deux surfaces en contact.',
    'El cierre encaja en la abertura o el borde de otra pieza. Dos tapas de anchura aparentemente similar pueden tener distinto perfil, rosca o asiento. El ajuste depende de la forma de las dos superficies de contacto.'],
  [/^katup\b/i,
    'Katup mengatur aliran pada suatu jalur. Bagian sambungan menghubungkan badan katup dengan jalur itu, sedangkan bagian internal menentukan cara aliran terbuka, tertutup, atau terbagi. Ukuran sambungan dan fungsi katup merupakan dua spesifikasi yang berbeda.',
    'A valve controls flow through a line. End connections join the valve body to the line, while the internal element determines how the path opens, closes or divides. Connection size and valve function describe different aspects of the component.',
    'Injap mengawal aliran melalui suatu saluran. Sambungan hujung menghubungkan badan injap dengan saluran, manakala bahagian dalaman menentukan cara laluan terbuka, tertutup atau bercabang. Saiz sambungan dan fungsi injap ialah dua ciri yang berbeza.',
    'Une vanne commande l’écoulement dans une conduite. Les raccords relient son corps à la conduite, tandis que l’organe interne détermine comment le passage s’ouvre, se ferme ou se divise. La dimension du raccord et la fonction de la vanne sont deux caractéristiques distinctes.',
    'Una válvula controla el flujo en una conducción. Las conexiones unen el cuerpo de la válvula a la línea y el elemento interno determina cómo se abre, se cierra o se divide el paso. El tamaño de conexión y la función de la válvula describen características distintas.'],
  [/^kabel\b/i,
    'Kabel menghubungkan dua bagian perangkat melalui penghantar atau jalur sinyal. Bentuk kepala sambungan membantu mengenali pasangannya, tetapi susunan kontak dan fungsi tiap jalur juga menentukan apakah sambungan itu sesuai.',
    'A cable connects parts of an instrument through conductors or a signal path. Connector shape helps identify its mating part. Contact layout and the function assigned to each path also determine whether the connection is suitable.',
    'Kabel menyambungkan bahagian peralatan melalui pengalir atau laluan isyarat. Bentuk penyambung membantu mengenal pasti pasangannya. Susunan sesentuh dan fungsi setiap laluan turut menentukan keserasian sambungan.',
    'Un câble relie des parties d’un appareil par des conducteurs ou une voie de signal. La forme du connecteur aide à identifier la pièce correspondante. L’agencement des contacts et la fonction de chaque voie déterminent aussi la compatibilité.',
    'Un cable conecta partes de un equipo mediante conductores o una vía de señal. La forma del conector ayuda a reconocer su pareja. La disposición de los contactos y la función de cada vía también determinan la compatibilidad.'],
  [/^(selang|pipa)\b/i,
    'Saluran membawa fluida dari satu titik ke titik lain. Diameter dalam menentukan ukuran jalur aliran, sedangkan diameter luar berhubungan dengan ruang pemasangan dan jenis sambungan. Dua saluran dengan diameter luar yang sama dapat memiliki ketebalan dinding berbeda.',
    'The line carries fluid from one point to another. Its inside diameter describes the flow passage; its outside diameter affects mounting space and connection fit. Two lines with the same outside diameter can have different wall thicknesses.',
    'Saluran membawa bendalir dari satu titik ke titik lain. Diameter dalam menunjukkan saiz laluan aliran. Diameter luar berkaitan dengan ruang pemasangan dan keserasian sambungan. Dua saluran dengan diameter luar yang sama boleh mempunyai ketebalan dinding yang berbeza.',
    'La conduite transporte un fluide d’un point à un autre. Le diamètre intérieur caractérise le passage du fluide. Le diamètre extérieur intervient dans l’encombrement et le raccordement. Deux conduites de même diamètre extérieur peuvent avoir des épaisseurs de paroi différentes.',
    'La conducción lleva fluido de un punto a otro. El diámetro interior describe el paso del fluido. El diámetro exterior afecta al espacio de montaje y al ajuste de la conexión. Dos conducciones con el mismo diámetro exterior pueden tener distinto espesor de pared.'],
  [/^(adaptor|sambungan|manifold)\b/i,
    'Komponen penghubung mempertemukan dua atau lebih bagian suatu rakitan. Pada sambungan berulir, diameter saja belum menggambarkan pasangan yang sesuai karena bentuk dan jarak ulir juga berperan. Pada sambungan tanpa ulir, permukaan kontak dan arah pemasangan menentukan kedudukannya.',
    'A connecting part joins two or more elements of an assembly. For a threaded connection, diameter alone does not define the mating part because thread form and pitch also matter. On an unthreaded joint the contact surfaces and orientation determine how the parts seat.',
    'Komponen penyambung menyatukan dua atau lebih bahagian pemasangan. Bagi sambungan berulir, diameter sahaja belum menentukan pasangannya kerana bentuk dan jarak ulir juga penting. Bagi sambungan tanpa ulir, permukaan sentuhan dan arah pemasangan menentukan kedudukannya.',
    'Une pièce de raccordement réunit deux éléments ou plus d’un assemblage. Pour un raccord fileté, le diamètre ne suffit pas à définir la pièce compatible car le profil et le pas du filet comptent aussi. Sans filetage, les surfaces de contact et l’orientation déterminent la position.',
    'Una pieza de conexión une dos o más elementos de un conjunto. En una unión roscada, el diámetro por sí solo no identifica la pieza compatible porque también importan el perfil y el paso de la rosca. En una unión sin rosca, las superficies de contacto y la orientación determinan el asiento.'],
  [/^corong\b/i,
    'Bukaan lebar pada corong menerima bahan dan mengarahkannya ke bukaan yang lebih sempit. Lebar mulut, bentuk kerucut dan panjang batang berpengaruh pada kecocokan dengan wadah penerima. Corong pemisah dan corong penyaring memiliki susunan yang berbeda dari corong pemindah biasa.',
    'A funnel receives material at its wide opening and guides it toward a narrower outlet. Mouth width, cone shape and stem length affect how it fits the receiving vessel. Separating and filter funnels have different arrangements from a plain transfer funnel.',
    'Bukaan lebar corong menerima bahan dan mengarahkannya ke saluran keluar yang lebih sempit. Lebar mulut, bentuk kon dan panjang batang mempengaruhi kesesuaian dengan bekas penerima. Corong pemisah dan corong turas mempunyai susunan yang berbeza daripada corong pemindahan biasa.',
    'L’entonnoir reçoit la matière par sa large ouverture et la dirige vers une sortie plus étroite. La largeur de la bouche, la forme du cône et la longueur de la tige influent sur son adaptation au récipient. Les modèles de séparation et de filtration diffèrent d’un entonnoir de transfert simple.',
    'El embudo recibe el material por su abertura ancha y lo dirige hacia una salida más estrecha. El ancho de la boca, la forma del cono y la longitud del vástago influyen en el ajuste al recipiente. Los embudos de separación y de filtración tienen una configuración distinta a la de un embudo de trasvase.'],
  [/^(gelas ukur|silinder ukur|labu ukur)\b/i,
    'Tanda volume berkaitan dengan bentuk wadah. Silinder ukur mempunyai deret garis untuk membaca lebih dari satu volume, sedangkan labu ukur biasanya mempunyai satu garis acuan pada leher yang sempit. Toleransi ukur merupakan spesifikasi tersendiri.',
    'Volume marks relate to the vessel geometry. A graduated cylinder has a series of marks for reading multiple volumes, while a volumetric flask generally has one reference mark on a narrow neck. Measurement tolerance is a separate specification.',
    'Tanda isipadu berkaitan dengan bentuk bekas. Silinder penyukat mempunyai beberapa tanda untuk membaca pelbagai isipadu, manakala kelalang volumetrik lazimnya mempunyai satu tanda rujukan pada leher yang sempit. Toleransi ukuran ialah spesifikasi yang berasingan.',
    'Les repères de volume correspondent à la géométrie du récipient. Une éprouvette graduée porte une série de traits pour lire plusieurs volumes, tandis qu’une fiole jaugée porte généralement un seul trait sur un col étroit. La tolérance de mesure constitue une spécification distincte.',
    'Las marcas de volumen se relacionan con la geometría del recipiente. Una probeta tiene varias graduaciones para leer distintos volúmenes, mientras que un matraz aforado suele tener una sola marca en un cuello estrecho. La tolerancia de medida constituye una especificación independiente.'],
  [/^kuvet\b/i,
    'Kuvet menempatkan sampel pada jalur cahaya suatu instrumen optik. Panjang lintasan cahaya berbeda dari lebar luar wadah. Bahan dinding dan rentang panjang gelombang yang sesuai menentukan pemakaiannya pada instrumen tertentu.',
    'A cuvette holds a sample in the light path of an optical instrument. Optical path length is distinct from the external width of the container. Wall material and the applicable wavelength range determine suitability for a particular instrument.',
    'Kuvet menempatkan sampel pada laluan cahaya alat optik. Panjang laluan cahaya berbeza daripada lebar luar bekas. Bahan dinding dan julat panjang gelombang yang sesuai menentukan keserasian dengan alat tertentu.',
    'Une cuvette place l’échantillon sur le trajet lumineux d’un instrument optique. Le trajet optique est distinct de la largeur extérieure du récipient. Le matériau des parois et la gamme de longueurs d’onde déterminent son adéquation à l’appareil.',
    'Una cubeta coloca la muestra en el trayecto de luz de un instrumento óptico. La longitud del paso óptico es distinta del ancho exterior del recipiente. El material de las paredes y el intervalo de longitudes de onda determinan su idoneidad para el instrumento.'],
  [/^(batang pengaduk|pengaduk magnetik)\b/i,
    'Pengaduk memindahkan gerakan ke cairan melalui bagian yang bersentuhan dengan cairan tersebut. Batang langsung dan batang magnetik menerima gerakan dengan cara berbeda. Bentuk dasar wadah dan ukuran batang menentukan ruang yang tersedia untuk gerak pengaduk.',
    'A stirrer transfers motion to liquid through the part in contact with it. A hand-driven rod and a magnetic stir bar receive motion in different ways. Vessel-base geometry and bar size determine the space available for the stirring element to move.',
    'Pengacau memindahkan gerakan kepada cecair melalui bahagian yang menyentuh cecair. Batang tangan dan batang magnet menerima gerakan dengan cara yang berbeza. Bentuk dasar bekas dan saiz batang menentukan ruang pergerakan pengacau.',
    'Un agitateur transmet un mouvement au liquide par la pièce qui le touche. Une tige entraînée à la main et un barreau magnétique reçoivent ce mouvement différemment. La forme du fond du récipient et les dimensions du barreau déterminent l’espace disponible.',
    'Un agitador transmite movimiento al líquido a través de la pieza que lo toca. Una varilla manual y una barra magnética reciben el movimiento de distinta manera. La geometría del fondo del recipiente y el tamaño de la barra determinan el espacio disponible para la agitación.']
];
function labPurpose(name, lang) {
  const i = ['id','en','ms','fr','es'].indexOf(lang);
  if (i < 0) return '';
  const row = equipmentPurposes.find(entry => entry[0].test(name));
  return row ? row[i+1] : '';
}

const purposeTests = principles.map(([p,...v])=>[new RegExp(p,'i'),v]);
const categoryOrFamily = (raw, family, i) => categories[clean(raw)]?.[i] || families[family][i];
const concentrationTerms = {EDP:'eau de parfum', EDT:'eau de toilette', EDC:'eau de cologne', Extrait:'extrait de parfum'};
const referenceModel = source => clean(source).replace(/\s*\((?:Penjepit|Penyimpan|Rak |Pengatur|Sekop|Celemek|Jerigen|Sarung|Sensor |Pelindung|Cawan|Meja|Pipet)[^)]*\)\s*$/i,'').trim() || clean(source);
function perfumeTerm(value, i) {
  return lookupTerms.reduce((str, [pattern, variants]) => str.replace(pattern, () => variants[i]), clean(value));
}
function phrase(fragments) {
  return fragments.filter(Boolean).join(' · ');
}
function collect(phraseText, patterns, index, maximum) {
  const hits = patterns.filter(item => item.pattern.test(phraseText)).map(item => item.text[index]);
  return [...new Set(hits)].slice(0,maximum);
}
function getLab(name, sourceName, visual, reference, category, key, lang) {
  const i = localeIndex(lang);
  const original = clean(name);
  const normalized = norm(original);
  const exact = blocks.find(([head]) => normalized === head || normalized.startsWith(head+' '));
  const head = exact?.[0] || normalized.split(/[\s,;(/]+/)[0];
  const classification = exact?.[1] || nouns[head];
  const family = classification?.[0] || 'general';
  const noun = i ? classification?.[i] || families[family][i] : original;
  const cat = categoryOrFamily(category,family,i);
  const ref = clean(reference);
  const code = clean(key).toUpperCase();
  const model = referenceModel(sourceName) || original;
  const sub = normalized.slice(head.length);
  const visualText = clean(visual);
  const view = labIllustration(visualText,i);
  const subterms = i ? collect(sub,modifierPatterns,i - 1,5) : [];
  const qualified = i && subterms.length ? noun+' ('+subterms.join(', ')+')' : noun;
  const displayName = i ? phrase([qualified, model]) : original;
  const exactPurpose = labPurpose(original, lang);
  const principle = purposeTests.find(([re])=>re.test(original))?.[1]?.[i] || '';
  const functionText = exactPurpose || principle;
  const contextual = functionText && (functionText.length > 235 || /^kondensor/i.test(original)) ? '' : profiles[family][i];
  const introduction = interpolate(copy.labIntro[i],{name:qualified,cat,source:model,ref});
  const description = [
    introduction,
    [functionText,contextual].filter(Boolean).join(' '),
    [view.text,copy.visualBasis[i]].filter(Boolean).join(' '),
    interpolate(copy.labVariants[i],{code})
  ];
  const summary = phrase([qualified, cat, ref, i ? model : view.all.slice(0,4).join(', ')]);
  const title = phrase([displayName,code]);
  const facts = [
    [labels.code[i],code,'sku'],[labels.topic[i],cat,'category'],[labels.ref[i],ref,'mpn'],
    [labels.model[i],model,'']
  ];
  return {name:displayName, title, summary, keywords:[displayName,model,ref,cat,code].filter(Boolean).join(', '),
    alt:phrase([qualified,view.all.slice(0,4).join(', ')]), description, facts, category:cat, topic:cat};
}
function getPerfume(name, format, volume, concentration, segment, key, lang, visual='', status='', visualType='') {
  const i = localeIndex(lang);
  const category = (/^botol decant parfum atomizer/i.test(name) ? formats.Aksesoris : formats[format] || formats.Parfum)[i];
  const accessory = /^botol decant parfum atomizer/i.test(name) || format === 'Aksesoris';
  const group = accessory ? 'accessory' : formatProfile[format] || 'other';
  const titleSource = clean(name).replace(/\btester for (?:her women|him men)\b/ig,(_,offset,str)=>/her women/i.test(str.slice(offset,offset+21))?'Tester for Women':'Tester for Men').replace(/\b(for her|pour femme) women\b/ig,'$1').replace(/\b(for him|pour homme) men\b/ig,'$1').replace(/(?:parfum wanita )?perfume cewek tahan lama dan wangi|(?:original )?tahan lama(?: dan wangi)?/ig,'').replace(/(ED[PTC]|extrait|parfum)\s+original(?=\s*(?:$|-|\d))/ig,'$1').trim();
  const named = /^botol decant parfum atomizer/i.test(name) ? ['Botol atomizer perjalanan untuk dekant parfum','Travel atomizer bottle for fragrance decants','Botol pengabus perjalanan untuk dekant wangian','Flacon vaporisateur de voyage pour décant','Frasco atomizador de viaje para decant'][i]+' '+clean(volume) : perfumeTerm(titleSource,i);
  const code = clean(key).toUpperCase();
  const v = perfumeTerm(volume,i);
  const c = clean(concentration);
  const s = labels[norm(segment)]?.[i] || '';
  const descC = concentrationTerms[c] ? c+' ('+concentrationTerms[c]+')' : c;
  const description = [
    interpolate(copy.perfIntro[i],{name:named,cat:category,code}),
    fragranceProfiles[group][i],
    v ? interpolate(copy.volume[i],{v}) : copy.noVolume[i],
    c ? interpolate(copy.conc[i],{c:descC}) : copy.noConc[i],
    s ? interpolate(copy.seg[i],{s}) : copy.noSeg[i]
  ];
  const appearance = perfumeVisual(clean(visual), allLocales[i], clean(status), clean(visualType));
  if (appearance) description.push(appearance);
  const facts = [
    [labels.code[i],code,'sku'],[labels.topic[i],category,'category'],
    [labels.volume[i],v,''],[labels.concentration[i],descC,''],[labels.segment[i],s,'']
  ].filter(item => item[1]);
  const details = [category,v,c,s].filter(Boolean);
  return { name:named, title:phrase([named,code]), summary:phrase([named,...details]), keywords:[named,...details,code].join(', '),
    alt:phrase([named,category,v]), description, facts, category, topic:category };
}
globalThis.DiracProductLocales = Object.freeze({lab:getLab, perfume:getPerfume});

})();

const compactTopics=[{"id":"c001","kind":"lab","titles":{"id":"Peralatan terkait suhu","en":"Temperature-related equipment","ms":"Peralatan berkaitan suhu","fr":"Matériel thermique","es":"Equipo térmico"},"keys":[1,16,34,51,61,63,69,76,112,121,150,168,194,198,214,245,248,270,276,324,341,348,431,471,521,539,543,642,724,733,741,773,957,4487,4854,4864,5140,5182,5321,5364,5381,5415,5460,6001,6029,6714,7494,7532,7537,7569,7578]},{"id":"c002","kind":"lab","titles":{"id":"Penyangga","en":"Support","ms":"Penyokong","fr":"Support","es":"Soporte"},"keys":[2,22,33,47,71,72,73,83,85,93,101,102,106,120,125,136,137,145,152,153,160,181,185,192,197,200,207,213,231,234,243,253,256,262,264,273,282,286,290,305,306,311,329,330,332,333,342,347,349,360,363,370,374,376,384,387,390,392,400,416,424,425,428,433,434,437,441,444,454,455,470,472,475,480,481,485,486,489,496,499,502,504,511,520,522,524,536,537,538,542,545,548,554,555,557,558,561,575,581,586,587,606,609,617,620,638,641,644,651,657,687,695,703,719,723,726,729,734,736,765,767,769,787,791,795,797,800,807,810,816,820,824,826,831,855,869,875,887,910,927,929,952,958,978,984,993,996,997,998,1205,4294,4466,4474,4476,4576,4580,4763,4777,4785,4799,4874,5147,5220,5239,5252,5294,5330,5388,5393,5552,5643,5682,5832,5836,5888,5942,5969,5971,5972,5989,6020,6031,6033,6036,6041,6042,6044,6116,6125,6201,6364,6375,6441,6569,6589,6728,6775,6795,6800,6975,7164,7173,7438,7442,7529,7591,7818,7821,8214,8219,8344,8358,8374,8483,8492,8520,8596,8602,8703,8706]},{"id":"c003","kind":"lab","titles":{"id":"Wadah","en":"Container","ms":"Bekas","fr":"Récipient","es":"Recipiente"},"keys":[3,4,5,11,14,15,25,31,36,38,43,44,57,60,62,65,68,77,80,109,117,126,128,133,144,151,158,162,167,174,178,183,186,187,193,204,208,230,242,247,252,254,255,257,259,274,284,289,295,308,317,320,335,338,340,350,354,359,361,371,373,381,383,385,386,389,391,394,397,399,401,403,405,407,410,414,415,423,429,430,440,453,458,462,464,465,468,474,483,490,495,514,517,518,526,527,530,546,553,568,569,576,578,591,595,596,608,610,613,621,626,633,634,635,637,639,643,648,652,655,664,667,669,672,676,685,688,691,696,701,705,711,713,716,720,722,727,732,752,761,762,766,771,777,780,782,785,790,794,796,798,809,817,821,832,836,857,864,870,872,873,876,882,889,892,906,912,914,918,919,923,936,937,940,942,947,948,954,956,959,962,965,969,971,980,985,986,988,999,1025,1218,4307,4417,4422,4568,4742,4752,4905,5081,5085,5093,5104,5120,5131,5151,5156,5163,5168,5173,5305,5320,5322,5352,5355,5394,5458,5510,5525,5538,5564,5568,5573,5579,5595,5598,5610,5614,5677,5680,5705,5794,5840,5869,5874,5880,5958,6105,6149,6152,6167,6195,6260,6279,6292,6342,6386,6420,6425,6431,6435,6446,6490,6491,6521,6526,6531,6577,6582,6591,6691,6692,6693,6695,6811,6961,7366,7370,7489,7492,7535,7582,7608,7674,7748,7750,7752,7820,7958,8185,8216,8356,8371,8484,8603,8669,8738,8750,8765,8767,8768]},{"id":"c004","kind":"lab","titles":{"id":"Perkakas","en":"Hand tool","ms":"Perkakas tangan","fr":"Outil à main","es":"Herramienta manual"},"keys":[6,13,18,21,39,42,46,48,50,52,53,58,59,74,91,114,131,138,142,147,148,157,171,182,191,211,216,221,237,240,261,281,316,322,327,343,346,353,357,406,451,506,516,529,593,632,645,661,690,746,803,871,885,4277,4410,4418,4423,4582,4764,4778,4824,5123,5245,5377,5384,5516,5519,5706,5814,5831,5986,6523,6564,6581,6598,6637,6726,6799,6976,7312,7344,7804,8119,8726]},{"id":"c005","kind":"lab","titles":{"id":"Perlengkapan laboratorium","en":"Laboratory item","ms":"Kelengkapan makmal","fr":"Article de laboratoire","es":"Artículo de laboratorio"},"keys":[7,12,55,70,81,96,97,98,99,104,111,118,140,149,159,164,166,173,177,224,225,227,233,241,246,250,263,266,268,283,287,291,297,299,315,344,345,358,362,367,369,372,375,396,398,417,420,427,439,447,456,460,461,466,473,478,487,488,493,498,503,505,509,513,532,534,541,550,571,579,584,588,611,616,623,624,625,627,636,640,650,658,659,665,668,675,678,679,698,699,700,702,704,706,709,710,721,728,740,743,753,757,758,759,760,763,764,774,775,776,778,788,789,792,802,804,806,819,823,825,827,828,829,833,837,838,843,844,845,846,850,852,858,860,863,868,874,878,883,886,888,897,898,899,900,904,907,920,925,932,934,939,949,955,960,966,970,972,973,976,977,979,981,982,990,1000,1014,4283,4292,4569,4620,4741,4753,4771,4775,4790,4803,4815,4818,4825,4831,4858,4887,4904,4911,4991,5080,5083,5100,5235,5297,5328,5347,5358,5363,5403,5453,5526,5535,5569,5585,5672,5685,5815,5915,5940,5959,5976,6108,6114,6163,6166,6169,6173,6175,6192,6212,6290,6293,6329,6355,6388,6392,6447,6482,6486,6501,6510,6515,6575,6580,6678,6720,6791,6796,6803,6838,6839,6935,6966,6978,7168,7253,7309,7389,7485,7531,7619,7670,7673,7676,7751,7965,8109,8112,8122,8218,8221,8225,8258,8346,8347,8375,8418,8493,8498,8523,8594,8658,8662]},{"id":"c006","kind":"lab","titles":{"id":"Peralatan pengukuran","en":"Measurement equipment","ms":"Peralatan pengukuran","fr":"Matériel de mesure","es":"Equipo de medición"},"keys":[8,10,64,92,202,232,298,319,452,491,585,599,602,604,629,656,662,663,670,681,682,683,684,692,712,735,748,750,781,801,812,848,851,859,895,901,913,915,928,931,946,4475,4745,4757,4862,5152,5293,5508,5511,6046,6218,6284,6353,7139,7183,7570,7960,8117]},{"id":"c007","kind":"lab","titles":{"id":"Peralatan pencampuran","en":"Mixing equipment","ms":"Peralatan pencampuran","fr":"Matériel de mélange","es":"Equipo de mezcla"},"keys":[9,19,37,75,78,94,107,132,143,179,217,229,236,251,258,260,267,275,303,326,331,337,364,378,380,382,388,393,402,418,438,457,459,467,476,477,484,512,519,523,528,533,544,551,618,622,628,649,666,680,725,770,839,902,909,933,4767,4769,4879,4889,5223,5867,5898,6606,6717,7165,8186,8494,8507]},{"id":"c008","kind":"lab","titles":{"id":"Perlengkapan pakai","en":"Wearable item","ms":"Kelengkapan untuk dipakai","fr":"Article à porter","es":"Artículo para uso personal"},"keys":[17,23,29,32,86,89,116,195,223,293,310,501,974,5007,5008,5411,6373,6379]},{"id":"c009","kind":"lab","titles":{"id":"Komponen aliran","en":"Fluid-path component","ms":"Komponen aliran","fr":"Composant de circuit fluidique","es":"Componente de circuito de fluidos"},"keys":[20,24,26,30,41,49,67,79,84,90,95,100,103,105,108,110,119,122,124,129,139,146,156,161,163,172,175,180,190,196,201,203,205,206,209,215,219,228,249,265,278,285,288,292,294,302,312,318,334,339,351,355,356,377,404,408,412,413,419,422,426,463,500,525,547,549,559,560,562,563,564,565,566,570,574,592,594,598,612,614,646,654,677,686,718,747,751,756,772,784,811,814,834,840,847,849,867,877,890,891,893,903,905,911,921,922,926,935,941,944,945,951,975,992,995,4286,4298,4409,4746,4747,4817,4823,4837,4838,4863,5116,5118,5122,5135,5148,5157,5161,5295,5296,5372,5423,5446,5451,5457,5544,5553,5558,5602,5845,5961,5966,5974,5979,5988,6133,6188,6189,6207,6219,6360,6361,6400,6438,6439,6440,6442,6449,6475,6480,6555,6574,6597,6601,6607,6777,6790,6797,6807,6962,7137,7305,7308,7373,7586,7679,7682,7803,7817,7834,8108,8126,8196,8212,8257,8360,8369,8482,8645,8667]},{"id":"c010","kind":"lab","titles":{"id":"Peralatan optik","en":"Optical equipment","ms":"Peralatan optik","fr":"Matériel optique","es":"Equipo óptico"},"keys":[27,35,88,123,130,134,154,165,189,199,222,226,235,296,307,313,445,492,601,630,653,689,744,805,818,894,950,5183,5853,6359,6805]},{"id":"c011","kind":"lab","titles":{"id":"Penutup","en":"Closure","ms":"Penutup","fr":"Fermeture","es":"Cierre"},"keys":[28,54,87,135,238,272,279,280,309,314,336,365,411,421,435,443,449,531,567,572,573,577,589,597,603,615,671,674,697,708,737,739,793,799,808,830,862,865,930,938,967,991,4841,5095,5097,5106,5112,5164,5534,5539,5574,5584,5589,5603,5606,5754,5868,6039,6104,6132,6185,6215,6256,6259,6346,6429,6444,6485,6495,6496,6498,6517,6518,6533,6554,6643,6646,6694,6783,6794,7247,7306,7411,7577,7678,8222,8255,8259,8487]},{"id":"c012","kind":"lab","titles":{"id":"Komponen mekanis","en":"Mechanical component","ms":"Komponen mekanikal","fr":"Composant mécanique","es":"Componente mecánico"},"keys":[40,56,66,82,113,115,170,184,212,218,239,244,277,321,323,328,366,368,409,432,436,448,469,479,482,494,510,535,540,552,556,580,583,590,607,619,647,693,694,707,714,717,731,738,745,749,755,779,783,786,813,815,854,861,880,881,908,916,917,943,953,961,968,994,4779,4794,4811,4832,4908,5096,5114,5228,5338,5615,5687,5701,5849,5967,5983,5999,6030,6106,6130,6190,6443,6640,6792,7490,7538,7922,7957,8227,8365,8486,8524,8604]},{"id":"c013","kind":"lab","titles":{"id":"Komponen listrik","en":"Electrical component","ms":"Komponen elektrik","fr":"Composant électrique","es":"Componente eléctrico"},"keys":[45,141,210,220,269,325,395,442,507,515,582,660,715,730,742,841,853,856,866,964,987,4411,6172,6191,6784,7536]},{"id":"c014","kind":"lab","titles":{"id":"Komponen penyaringan","en":"Filtration component","ms":"Komponen penurasan","fr":"Composant de filtration","es":"Componente de filtración"},"keys":[127,155,169,176,188,271,300,301,304,352,446,450,497,508,600,605,631,754,768,835,842,879,896,983,4784,5087,5520,6423,7587,7598,8187,8485]},{"id":"c015","kind":"lab","titles":{"id":"Bahan atau komponen lembaran","en":"Sheet or surface component","ms":"Bahan atau komponen kepingan","fr":"Matériau en feuille ou élément de surface","es":"Material en lámina o componente de superficie"},"keys":[379,673,822,884,924,963,989,4288,4588,4756,4789,4798,4807,5133,5507,5808,5817,5857,5980,6157,6280,6351,6715,6793,7594,7612,8349,8514,8597,8740]},{"id":"c016","kind":"lab","titles":{"id":"Alat Gelas, Resin, Wadah Logam","en":"Glassware, resinware and metal containers","ms":"Peralatan kaca, resin dan bekas logam","fr":"Verrerie, matériel en résine et récipients métalliques","es":"Material de vidrio, resina y recipientes metálicos"},"keys":[1001,1002,1003,1004,1005,1006,1007,1009,1010,1011,1017,1019,1022,1037,1039,1040,1041,1044,1046,1053,1054,1056,1057,1060,1063,1068,1073,1074,1079,1082,1083,1084,1088,1092,1093,1094,1104,1106,1114,1116,1119,1120,1123,1124,1125,1126,1133,1144,1146,1147,1155,1156,1157,1163,1167,1171,1172,1173,1174,1176,1185,1186,1188,1189,1192,1194,1196,1197,1199,1203,1208,1212,1213,1217,1222,1223,1224,1225,1226,1227,1228,1229,1230,1234,1235,1236,1241,1244,1245,1249,1250,1252,1255,1257,1260,1263,1274,1275,1279,1280,1296,1297,1301,1306,1397,1417,1442,1463,1470,1471,1477,1496,1499,1527,1534,1539,1540,1550,1582,1589,1591,1596,1602,1603,1609,1611,1614,1616,1619,1622,1625,1626,1629,1631,1637,1640,1641,1645,1646,1649,1662,1672,1681,1686,1689,1692,1695,1710,1714,1725,1741,1758,1762,1765,1766,1769,1772,1775,1776,1779,1795,1800,1802,1804,1810,1814,1820,1827,1837,1866,1873,1901,1909,1926,1933,1951,1957,1968,1969,1976,1989,1993,2049,2113,2118,2121,2123,2146,2158,2170,2183,2184,2232,2233,2234,2251,2257,2263,2265,2282,2301,2305,2312,2313,2342,2347,2348,2351,2370,2373,2374,2379,2381,2382,2387,2388,2389,2390,2395,2396,2401,2403,2405,2407,2409,2411,2435,2457,2474,2483,2485,2488,2492,2493,2495,2542,2547,2551,2552,2555,2569,2573,2576,2579,2581,2583,2598,2604,2606,2615,2616,2629,2660,2665,2667,2668,2671,2676,2678,2679,2680,2685,2698,2701,2703,2708,2712,2714,2726,2735,2758,2774,2775,2779,2780,2783,2785,2787,2798,2799,2804,2807,2816,2817,2818,2822,2823,2828,2830,2831,2833,2841,2842,2843,2845,2862,2866,2927,2932,2950,2955,2963,2964,2965,2966,2968,2969,2970,2973,2975,2976,2980,2981,2982,2987,2990,2994,2997,2998,3004,3005,3009,3012,3027,3028,3030,3039,3042,3053,3055,3059,3064,3065,3069,3090,3092,3094,3097,3100,3104,3113,3127,3146,3151,3153,3167,3169,3172,3173,3194,3195,3198,3199,3203,3209,3228,3238,3241,3242,3247,3252,3253,3255,3257,3258,3259,3261,3263,3264,3265,3266,3271,3272,3274,3275,3276,3277,3339,3340,3341,3343,3344,3347,3362,3363,3402,3403,3404,3408,3409,3411,3413,3417,3418,3420,3422,3423,3424,3438,3444,3462,3464,3474,3477,3501,3502,3524,3562,3570,3573,3580,3587,3629,3637,3656,3660,3680,3696,3702,3703,3705,3717,3719,3723,3725,3754,3756,3758,3766,3767,3786,3788,3818,3824,3935,3939,3943,3946,3948,3949,3951,3953,3965,3967,3976,3989,4013,4016,4020,4022,4023,4024,4026,4028,4031,4032,4038,4041,4043,4047,4050,4052,4053,4056,4083,4117,4150,4169,4174,4175,4178,4180,4184,4186,4189,4190,4193,4195,4196,4197,4198,4199,4230,4236,4240,4241,4243,4249,4263,4267,4268,4289,4295,4300,4306,4312,4313,4315,4316,4320,4321,4322,4324,4326,4327,4330,4331,4332,4333,4336,4340,4341,4344,4345,4348,4349,4354,4357,4358,4361,4364,4366,4367,4370,4376,4379,4383,4392,4400,4404,4421,4432,4465,4480,4515,4517,4520,4528,4530,4531,4532,4533,4535,4537,4539,4544,4545,4546,4548,4550,4552,4553,4554,4555,4556,4557,4558,4559,4563,4564,4565,4566,4567,4575,4584,4624,4666,4683,4688,4722,4761,4768,4773,4783,4788,4810,4814,4840,4853,4859,4888,4894,4896,4899,4915,4924,4925,4928,4931,4955,4982,5006,5011,5035,5058,5075,5084,5129,5134,5139,5146,5160,5174,5192,5201,5207,5219,5229,5243,5258,5263,5304,5329,5337,5378,5379,5382,5392,5398,5412,5416,5422,5523,5533,5548,5557,5563,5572,5583,5593,5601,5613,5639,5647,5670,5673,5681,5689,5702,5709,5722,5729,5737,5752,5809,5810,5816,5822,5827,5828,5839,5850,5861,5884,5910,5917,5943,5949,5955,5960,5963,5965,5985,5991,5993,5998,6005,6015,6018,6045,6064,6077,6101,6102,6113,6118,6126,6127,6129,6139,6141,6154,6158,6159,6161,6170,6178,6182,6187,6214,6222,6242,6245,6253,6278,6281,6289,6291,6294,6298,6299,6301,6304,6306,6308,6318,6347,6354,6357,6358,6372,6377,6402,6419,6422,6424,6479,6484,6489,6494,6504,6506,6508,6514,6516,6520,6525,6530,6550,6560,6568,6572,6588,6590,6594,6596,6609,6616,6617,6618,6620,6635,6653,6655,6669,6671,6702,6722,6745,6765,6774,6786,6816,6832,6842,6855,6867,6874,6877,6879,6885,6887,6890,6919,6922,6924,6931,6972,6985,6987,6990,6998,7009,7019,7045,7058,7067,7114,7115,7116,7119,7121,7125,7126,7166,7169,7172,7227,7235,7238,7244,7254,7269,7274,7296,7310,7337,7343,7379,7385,7387,7439,7441,7453,7455,7456,7457,7458,7461,7462,7463,7466,7493,7519,7524,7526,7552,7583,7585,7588,7589,7597,7645,7698,7705,7745,7768,7778,7782,7815,7828,7839,7840,7849,7852,7853,7855,7856,7858,7859,7861,7865,7875,7882,7895,7903,7907,7908,7915,7942,7973,7982,7999,8000,8003,8004,8005,8020,8030,8031,8032,8037,8038,8040,8041,8044,8046,8049,8054,8060,8063,8068,8069,8077,8085,8113,8125,8132,8133,8134,8135,8136,8154,8156,8158,8159,8162,8163,8164,8165,8166,8168,8169,8170,8171,8172,8176,8189,8202,8220,8224,8231,8232,8233,8237,8238,8239,8252,8275,8276,8278,8280,8282,8283,8285,8286,8287,8289,8331,8363,8373,8378,8382,8390,8401,8402,8405,8407,8408,8422,8449,8539,8562,8585,8586,8605,8608,8618,8619,8620,8621,8641,8642,8656,8688,8737,8764,8766,8769,8770,8774,8783,8784,8785,8787,8804,8808,8823]},{"id":"c017","kind":"lab","titles":{"id":"Alat Ukur, Dispenser Pipet, Suntikan","en":"Measuring equipment, pipette dispensers and syringes","ms":"Alat ukur, pendispens pipet dan picagari","fr":"Instruments de mesure, distributeurs de pipettes et seringues","es":"Instrumentos de medida, dispensadores de pipetas y jeringas"},"keys":[1008,1012,1013,1030,1043,1061,1065,1071,1076,1078,1080,1081,1095,1096,1100,1108,1112,1115,1118,1127,1128,1129,1130,1135,1145,1149,1151,1154,1162,1170,1180,1183,1204,1211,1221,1232,1242,1243,1251,1258,1268,1277,1294,1403,1410,1425,1432,1444,1455,1456,1460,1474,1476,1502,1519,1532,1541,1546,1567,1573,1574,1576,1579,1583,1585,1587,1590,1592,1593,1597,1604,1608,1612,1620,1636,1669,1673,1674,1678,1680,1709,1713,1715,1720,1744,1748,1755,1790,1811,1831,1878,1881,1902,1905,1908,1936,1945,1950,1953,1964,1992,2032,2099,2105,2131,2134,2139,2156,2162,2172,2179,2248,2253,2260,2262,2270,2272,2329,2338,2361,2364,2365,2366,2383,2393,2432,2439,2484,2490,2540,2553,2563,2568,2595,2632,2658,2662,2724,2763,2781,2871,2880,2881,2924,2934,2938,2951,2954,2957,2959,2960,2962,3034,3043,3067,3070,3082,3088,3095,3108,3164,3210,3214,3215,3217,3221,3222,3223,3227,3230,3235,3301,3302,3309,3319,3331,3334,3337,3354,3445,3471,3516,3517,3520,3523,3540,3544,3554,3555,3560,3563,3564,3572,3579,3621,3638,3691,3714,3732,3755,3760,3768,3776,3778,3781,3783,3785,3787,3789,3790,3791,3800,3803,3807,3820,3910,3925,3937,3940,3941,3945,3970,3982,4018,4034,4082,4086,4111,4128,4130,4133,4140,4157,4158,4159,4161,4162,4164,4167,4168,4176,4183,4229,4253,4259,4271,4309,4373,4396,4405,4412,4425,4456,4467,4492,4498,4512,4513,4518,4523,4529,4607,4621,4667,4697,4711,4715,4737,4819,4844,4912,4913,4916,4933,4949,4973,5020,5078,5086,5089,5094,5149,5177,5208,5210,5250,5257,5260,5265,5266,5283,5290,5306,5339,5356,5395,5405,5545,5554,5559,5565,5575,5604,5640,5653,5657,5683,5699,5725,5745,5844,5870,5951,5994,6002,6010,6016,6059,6085,6109,6147,6208,6225,6248,6257,6288,6296,6317,6396,6416,6427,6432,6463,6469,6470,6483,6492,6512,6527,6534,6561,6578,6647,6690,6701,6708,6725,6744,6755,6758,6821,6823,6827,6828,6840,6854,6860,6872,6918,6970,7048,7052,7071,7107,7108,7111,7112,7124,7178,7197,7198,7241,7259,7261,7262,7266,7272,7279,7301,7335,7349,7363,7406,7408,7446,7452,7475,7503,7521,7522,7523,7525,7527,7560,7562,7573,7579,7601,7611,7613,7623,7637,7648,7654,7669,7680,7681,7693,7694,7701,7702,7706,7707,7712,7741,7742,7765,7775,7808,7812,7823,7833,7841,7843,7854,7883,7904,7911,7914,7933,7935,7944,7962,7968,7969,7975,7977,7978,7980,7981,8008,8015,8017,8022,8029,8043,8072,8073,8074,8089,8093,8106,8110,8111,8142,8143,8147,8148,8157,8198,8201,8215,8228,8234,8235,8251,8253,8326,8342,8348,8350,8353,8370,8376,8380,8384,8444,8452,8470,8500,8502,8515,8533,8560,8606,8607,8609,8610,8611,8612,8634,8644,8653,8664,8697,8773,8780,8782,8809,8810,8811]},{"id":"c018","kind":"lab","titles":{"id":"Perlengkapan Laboratorium Penelitian","en":"Research laboratory supplies","ms":"Kelengkapan makmal penyelidikan","fr":"Fournitures de laboratoire de recherche","es":"Material de laboratorio de investigación"},"keys":[1015,1016,1021,1023,1024,1029,1033,1035,1045,1050,1051,1055,1069,1070,1072,1085,1097,1099,1110,1111,1113,1131,1134,1137,1138,1139,1140,1142,1143,1148,1150,1152,1153,1158,1164,1165,1169,1178,1179,1184,1190,1195,1198,1210,1219,1220,1253,1254,1271,1281,1282,1283,1290,1291,1292,1293,1295,1303,1307,1308,1310,1316,1318,1320,1322,1324,1326,1327,1329,1331,1335,1336,1337,1338,1339,1343,1344,1345,1346,1347,1350,1351,1352,1354,1355,1356,1357,1360,1361,1362,1364,1365,1366,1367,1368,1370,1386,1391,1395,1423,1434,1438,1440,1443,1448,1450,1491,1513,1514,1524,1537,1544,1545,1549,1552,1553,1556,1558,1561,1562,1563,1566,1568,1572,1595,1610,1615,1628,1632,1634,1642,1644,1650,1651,1652,1654,1655,1656,1657,1658,1664,1675,1700,1705,1708,1712,1718,1727,1736,1743,1750,1768,1773,1781,1782,1784,1786,1791,1808,1809,1813,1824,1826,1830,1832,1834,1835,1838,1840,1847,1848,1853,1854,1855,1856,1861,1863,1864,1867,1868,1869,1871,1876,1883,1884,1886,1888,1891,1893,1895,1896,1899,1904,1907,1910,1912,1916,1917,1919,1920,1921,1922,1927,1940,1941,1946,1947,1955,1972,1979,1980,1984,1986,1996,1998,1999,2003,2004,2005,2007,2009,2010,2012,2013,2014,2016,2017,2020,2024,2027,2028,2029,2030,2033,2038,2040,2041,2045,2047,2052,2054,2056,2057,2058,2062,2065,2066,2067,2071,2073,2074,2078,2082,2083,2091,2092,2094,2101,2102,2104,2107,2115,2117,2119,2124,2125,2126,2128,2142,2145,2147,2148,2151,2152,2153,2155,2157,2159,2161,2171,2175,2176,2177,2178,2180,2181,2182,2187,2188,2192,2194,2195,2196,2197,2198,2201,2203,2204,2205,2206,2207,2211,2213,2216,2218,2219,2227,2231,2237,2241,2245,2247,2249,2250,2271,2281,2284,2285,2286,2291,2297,2299,2300,2303,2306,2309,2311,2314,2316,2317,2318,2321,2323,2326,2330,2331,2333,2335,2336,2337,2339,2344,2346,2355,2357,2363,2368,2375,2378,2391,2392,2397,2398,2399,2402,2406,2408,2410,2413,2414,2416,2419,2421,2422,2423,2425,2427,2428,2430,2453,2455,2458,2461,2466,2471,2473,2478,2482,2486,2497,2501,2502,2504,2506,2507,2509,2510,2513,2514,2515,2516,2517,2518,2519,2520,2521,2522,2523,2524,2525,2526,2528,2529,2541,2544,2546,2550,2554,2556,2558,2560,2565,2570,2571,2572,2574,2575,2586,2592,2596,2607,2610,2613,2622,2628,2633,2636,2638,2640,2643,2649,2652,2655,2657,2659,2661,2663,2664,2666,2669,2673,2686,2688,2690,2691,2696,2705,2706,2707,2709,2716,2720,2721,2722,2723,2727,2730,2731,2732,2738,2740,2741,2742,2743,2744,2745,2747,2751,2756,2757,2759,2760,2764,2766,2767,2770,2782,2784,2789,2790,2791,2797,2801,2805,2806,2809,2810,2811,2815,2819,2827,2832,2834,2835,2836,2846,2847,2851,2855,2857,2858,2869,2874,2882,2883,2884,2885,2886,2887,2888,2890,2891,2892,2893,2894,2895,2897,2898,2899,2900,2902,2909,2914,2915,2917,2920,2921,2926,2928,2930,2931,2935,2939,2942,2944,2946,2967,2972,2977,2983,2985,2986,2989,2991,3006,3007,3008,3011,3014,3016,3018,3019,3020,3021,3024,3031,3038,3041,3045,3046,3047,3049,3050,3052,3057,3060,3061,3066,3071,3074,3075,3076,3077,3078,3083,3086,3087,3089,3091,3096,3099,3103,3105,3110,3112,3115,3118,3120,3123,3124,3125,3128,3129,3132,3134,3139,3141,3142,3144,3145,3147,3148,3150,3154,3155,3158,3159,3161,3162,3163,3168,3170,3171,3174,3175,3176,3177,3179,3181,3183,3186,3188,3191,3193,3196,3201,3216,3229,3234,3243,3260,3268,3270,3279,3280,3282,3285,3288,3290,3291,3294,3295,3297,3299,3307,3311,3312,3314,3321,3332,3342,3349,3351,3353,3360,3364,3365,3366,3367,3371,3373,3377,3379,3380,3381,3383,3387,3389,3391,3396,3406,3410,3416,3419,3421,3425,3426,3427,3428,3429,3431,3433,3434,3440,3441,3442,3446,3447,3450,3452,3454,3455,3459,3460,3461,3463,3465,3466,3467,3470,3472,3473,3483,3493,3495,3514,3525,3526,3527,3529,3530,3532,3533,3535,3536,3537,3538,3539,3541,3547,3548,3550,3551,3552,3553,3565,3574,3576,3581,3582,3585,3589,3591,3593,3595,3598,3600,3601,3602,3603,3608,3611,3614,3620,3622,3624,3628,3630,3634,3635,3640,3641,3646,3649,3650,3653,3657,3658,3659,3661,3662,3663,3664,3665,3666,3667,3669,3673,3675,3677,3678,3679,3681,3682,3683,3684,3686,3693,3694,3695,3698,3699,3700,3704,3708,3710,3715,3718,3720,3721,3727,3728,3731,3735,3737,3738,3740,3741,3743,3745,3746,3747,3750,3752,3762,3769,3770,3775,3795,3797,3799,3802,3804,3809,3810,3816,3827,3832,3835,3841,3843,3847,3849,3852,3864,3866,3869,3876,3877,3878,3881,3882,3883,3885,3886,3887,3891,3892,3893,3894,3895,3896,3897,3901,3902,3904,3906,3907,3908,3911,3912,3915,3916,3917,3918,3921,3927,3931,3932,3934,3938,3950,3955,3956,3958,3962,3963,3971,3977,3979,3983,3986,3992,3997,4001,4004,4010,4036,4039,4042,4045,4049,4051,4055,4058,4059,4062,4069,4071,4072,4075,4079,4080,4081,4085,4087,4089,4090,4091,4092,4094,4096,4098,4100,4106,4112,4116,4118,4119,4122,4123,4124,4125,4129,4134,4144,4151,4153,4173,4177,4182,4187,4200,4201,4202,4203,4204,4205,4206,4207,4208,4209,4210,4211,4212,4213,4214,4215,4216,4217,4218,4219,4220,4221,4222,4223,4224,4225,4226,4252,4257,4260,4262,4265,4270,4276,4282,4287,4299,4303,4311,4314,4317,4319,4323,4325,4334,4335,4338,4343,4346,4350,4355,4359,4362,4365,4368,4371,4372,4374,4378,4384,4391,4416,4420,4427,4430,4431,4434,4439,4440,4441,4443,4444,4446,4447,4450,4451,4454,4455,4457,4469,4473,4491,4493,4500,4524,4525,4536,4538,4541,4547,4549,4551,4560,4574,4579,4583,4594,4595,4625,4626,4627,4628,4629,4630,4631,4632,4633,4634,4635,4636,4637,4638,4639,4640,4641,4642,4643,4644,4645,4646,4647,4648,4649,4650,4651,4652,4653,4654,4655,4659,4661,4662,4668,4673,4675,4677,4679,4680,4685,4692,4694,4701,4706,4707,4709,4733,4760,4766,4770,4772,4782,4797,4802,4806,4822,4830,4836,4843,4845,4846,4848,4878,4898,4903,4907,4921,4930,4934,4935,4937,4939,4943,4946,4948,4951,4952,4953,4954,4956,4957,4958,4960,4961,4963,4964,4968,4969,4972,4974,4975,4976,4977,4979,4980,4983,4984,5001,5012,5013,5014,5015,5016,5019,5021,5022,5023,5024,5025,5026,5027,5028,5029,5030,5031,5032,5033,5034,5039,5040,5045,5048,5049,5055,5056,5061,5063,5064,5065,5066,5067,5068,5069,5070,5082,5088,5090,5091,5092,5098,5099,5101,5102,5103,5105,5107,5108,5109,5110,5111,5113,5115,5117,5119,5121,5124,5125,5126,5127,5128,5145,5167,5170,5178,5181,5185,5186,5190,5191,5193,5195,5198,5199,5200,5217,5226,5234,5237,5241,5254,5256,5259,5267,5271,5274,5276,5277,5280,5281,5284,5285,5286,5287,5288,5289,5291,5303,5311,5336,5340,5351,5368,5371,5375,5376,5383,5391,5402,5404,5410,5421,5426,5427,5428,5429,5430,5431,5432,5433,5434,5435,5436,5437,5438,5439,5440,5441,5442,5443,5444,5445,5447,5448,5449,5450,5452,5454,5455,5456,5459,5461,5462,5463,5464,5465,5466,5467,5468,5469,5470,5471,5472,5473,5474,5475,5476,5477,5478,5479,5480,5481,5482,5483,5484,5485,5486,5487,5488,5489,5490,5491,5492,5493,5494,5495,5496,5497,5498,5499,5500,5501,5502,5503,5504,5513,5515,5518,5524,5532,5543,5551,5562,5578,5582,5588,5592,5594,5600,5609,5616,5617,5618,5619,5623,5624,5625,5630,5638,5646,5655,5656,5658,5664,5688,5698,5715,5719,5721,5740,5743,5748,5751,5755,5756,5757,5758,5759,5760,5761,5762,5763,5764,5765,5766,5767,5768,5769,5770,5771,5772,5773,5774,5775,5776,5777,5778,5779,5780,5781,5782,5783,5784,5785,5786,5787,5788,5789,5790,5791,5792,5793,5795,5796,5797,5798,5799,5800,5801,5802,5803,5804,5805,5806,5807,5820,5821,5829,5852,5862,5866,5872,5873,5889,5894,5896,5897,5900,5918,5919,5920,5921,5922,5923,5924,5925,5926,5927,5928,5929,5930,5931,5932,5933,5934,5935,5936,5937,5938,5939,5944,5950,5954,5957,5962,5964,5968,5973,5975,5982,5984,5987,5996,5997,6000,6006,6013,6025,6028,6034,6038,6043,6047,6048,6049,6050,6051,6052,6053,6054,6055,6056,6060,6061,6063,6065,6066,6068,6074,6075,6076,6078,6079,6080,6081,6083,6086,6094,6107,6117,6122,6124,6128,6131,6136,6137,6140,6142,6146,6155,6160,6198,6221,6229,6230,6231,6232,6233,6234,6235,6236,6237,6238,6241,6243,6244,6249,6254,6255,6258,6263,6265,6266,6269,6271,6274,6277,6283,6286,6295,6297,6303,6310,6313,6314,6316,6320,6324,6328,6333,6334,6344,6345,6350,6352,6370,6401,6406,6407,6408,6409,6410,6411,6412,6421,6426,6428,6430,6433,6434,6436,6437,6445,6448,6450,6451,6452,6453,6454,6455,6456,6457,6458,6459,6460,6465,6466,6471,6473,6478,6488,6493,6497,6500,6502,6503,6505,6507,6509,6511,6513,6519,6522,6524,6528,6529,6532,6535,6536,6537,6539,6540,6543,6545,6547,6549,6559,6563,6567,6587,6605,6608,6614,6619,6622,6623,6629,6632,6636,6652,6656,6659,6660,6664,6666,6667,6668,6673,6675,6680,6681,6682,6683,6684,6685,6696,6697,6698,6705,6707,6709,6710,6712,6718,6727,6730,6731,6734,6735,6737,6740,6746,6750,6753,6767,6779,6780,6812,6813,6814,6815,6817,6833,6836,6845,6849,6850,6851,6864,6869,6873,6875,6876,6878,6880,6882,6883,6884,6886,6889,6892,6894,6895,6897,6898,6899,6900,6901,6903,6904,6906,6908,6909,6910,6913,6914,6921,6928,6929,6942,6943,6944,6945,6949,6950,6953,6955,6956,6968,6984,6988,6994,6995,6996,6997,7000,7001,7002,7003,7008,7013,7015,7017,7021,7022,7023,7024,7025,7026,7028,7030,7037,7049,7056,7061,7065,7066,7069,7073,7074,7075,7079,7080,7081,7082,7084,7090,7091,7092,7093,7094,7099,7100,7103,7104,7106,7117,7120,7123,7129,7130,7131,7132,7133,7135,7143,7148,7150,7151,7154,7155,7156,7157,7158,7163,7177,7185,7190,7192,7193,7195,7196,7199,7202,7206,7209,7210,7212,7213,7214,7216,7217,7222,7223,7224,7226,7228,7230,7231,7233,7234,7236,7237,7240,7242,7243,7251,7260,7264,7265,7267,7271,7280,7283,7290,7292,7293,7295,7298,7302,7303,7316,7317,7318,7320,7321,7323,7326,7328,7330,7336,7338,7342,7353,7354,7355,7356,7357,7358,7359,7360,7377,7378,7380,7391,7401,7405,7409,7415,7416,7419,7420,7426,7429,7434,7436,7445,7451,7473,7477,7478,7479,7480,7481,7482,7483,7484,7491,7498,7499,7500,7501,7505,7511,7512,7514,7516,7518,7556,7557,7558,7559,7565,7600,7607,7618,7626,7628,7630,7632,7636,7639,7650,7657,7662,7664,7665,7667,7668,7687,7689,7692,7696,7700,7722,7733,7734,7735,7737,7738,7739,7740,7749,7753,7754,7755,7756,7757,7758,7759,7760,7761,7762,7763,7766,7772,7774,7777,7790,7793,7796,7798,7806,7809,7810,7813,7814,7825,7831,7835,7836,7837,7838,7842,7844,7847,7848,7860,7863,7866,7869,7881,7888,7889,7898,7899,7901,7905,7906,7909,7910,7916,7917,7921,7931,7934,7936,7938,7940,7949,7951,7959,7964,7970,7974,7976,7983,7985,7986,7987,7988,7989,7990,7992,7994,7996,8001,8010,8011,8012,8014,8023,8024,8025,8026,8027,8028,8033,8035,8036,8048,8052,8055,8057,8064,8065,8070,8076,8078,8084,8088,8091,8094,8097,8099,8100,8101,8104,8139,8141,8144,8145,8146,8149,8151,8153,8161,8167,8173,8174,8175,8178,8191,8193,8200,8203,8204,8206,8208,8209,8230,8248,8249,8250,8254,8256,8260,8261,8262,8263,8264,8265,8266,8267,8268,8269,8273,8274,8277,8281,8292,8293,8294,8295,8297,8301,8302,8303,8306,8307,8323,8324,8325,8333,8334,8335,8337,8340,8355,8368,8383,8386,8387,8388,8389,8391,8394,8395,8396,8397,8400,8403,8404,8406,8415,8421,8443,8445,8453,8454,8455,8456,8457,8458,8459,8460,8461,8467,8469,8472,8473,8474,8475,8476,8477,8478,8479,8480,8481,8497,8503,8522,8534,8536,8555,8557,8558,8563,8587,8590,8592,8615,8616,8617,8624,8625,8626,8627,8628,8629,8630,8631,8632,8633,8636,8640,8643,8646,8647,8648,8649,8650,8651,8652,8661,8701,8709,8717,8721,8727,8728,8730,8732,8734,8735,8736,8739,8741,8749,8751,8759,8760,8761,8762,8772,8776,8779,8786,8788,8789,8792,8795,8800,8803,8805,8806,8807,8814,8815,8816,8817,8818,8819,8820,8822,8824,8826,8830,8831]},{"id":"c019","kind":"lab","titles":{"id":"Penyimpanan, Peralatan, Fasilitas Laboratorium","en":"Storage, equipment and laboratory facilities","ms":"Penyimpanan, peralatan dan kemudahan makmal","fr":"Rangement, équipement et installations de laboratoire","es":"Almacenamiento, equipos e instalaciones de laboratorio"},"keys":[1018,1032,1066,1086,1087,1089,1091,1101,1102,1103,1105,1117,1122,1132,1187,1191,1201,1238,1240,1247,1248,1259,1261,1266,1278,1289,1304,1323,1333,1340,1349,1353,1359,1381,1382,1388,1392,1393,1399,1401,1406,1409,1411,1414,1419,1420,1501,1507,1538,1565,1580,1584,1586,1599,1617,1638,1663,1687,1688,1693,1696,1703,1729,1749,1752,1777,1785,1789,1796,1798,1799,1803,1806,1816,1829,1849,1887,1889,1890,1911,1913,1918,1925,1931,1959,1971,2002,2008,2018,2031,2036,2037,2059,2079,2085,2106,2109,2132,2135,2167,2190,2199,2210,2226,2236,2256,2259,2269,2274,2304,2307,2328,2332,2360,2394,2400,2404,2434,2465,2503,2536,2578,2590,2593,2625,2626,2637,2644,2648,2674,2683,2697,2702,2711,2729,2733,2739,2748,2754,2765,2769,2792,2794,2837,2859,2889,2911,2979,3022,3056,3080,3093,3102,3111,3136,3137,3152,3166,3182,3184,3187,3189,3245,3286,3287,3289,3305,3328,3338,3350,3375,3384,3392,3412,3496,3508,3509,3534,3542,3569,3609,3615,3644,3647,3651,3674,3689,3733,3736,3739,3764,3772,3779,3796,3808,3813,3814,3817,3819,3822,3823,3828,3834,3840,3851,3933,3966,3999,4061,4066,4068,4097,4101,4104,4113,4121,4131,4132,4135,4136,4138,4142,4160,4245,4285,4305,4353,4356,4360,4387,4388,4397,4408,4437,4448,4449,4462,4486,4503,4504,4505,4514,4527,4573,4596,4604,4605,4612,4669,4676,4682,4687,4698,4703,4712,4718,4721,4730,4731,4740,4744,4749,4762,4765,4787,4793,4796,4801,4805,4809,4821,4829,4835,4839,4847,4867,4893,4902,4914,4923,4936,4950,4971,5004,5005,5053,5059,5076,5141,5144,5162,5172,5184,5197,5206,5225,5233,5249,5278,5302,5319,5327,5335,5341,5354,5362,5366,5367,5370,5390,5397,5409,5420,5512,5522,5528,5531,5542,5550,5556,5631,5633,5635,5637,5645,5651,5654,5663,5675,5679,5700,5711,5713,5744,5818,5824,5826,5835,5843,5847,5848,5854,5859,5863,5871,5877,5883,5887,5890,5891,5906,5945,5953,6003,6012,6035,6040,6070,6088,6095,6148,6153,6156,6168,6176,6180,6202,6209,6217,6228,6246,6262,6285,6300,6302,6309,6319,6321,6337,6340,6367,6385,6399,6468,6551,6571,6593,6595,6603,6610,6615,6621,6651,6658,6662,6663,6665,6670,6679,6687,6704,6760,6764,6768,6770,6776,6782,6809,6810,6826,6831,6835,6846,6853,6857,6870,6881,6915,6917,6920,6934,6964,6989,6991,7020,7032,7041,7053,7057,7063,7070,7078,7086,7087,7088,7089,7141,7142,7176,7181,7201,7204,7221,7232,7245,7246,7263,7273,7277,7281,7287,7322,7324,7327,7339,7341,7346,7348,7376,7383,7384,7399,7400,7404,7413,7433,7454,7459,7460,7464,7468,7474,7487,7488,7496,7539,7540,7541,7542,7543,7544,7545,7546,7547,7548,7549,7550,7551,7568,7605,7610,7614,7624,7629,7633,7663,7675,7704,7718,7720,7724,7725,7726,7727,7728,7729,7730,7731,7744,7783,7784,7792,7795,7801,7816,7819,7824,7826,7878,7879,7920,7923,7926,7930,7946,7947,7979,8006,8080,8103,8114,8130,8152,8160,8179,8183,8226,8284,8320,8321,8322,8357,8362,8377,8381,8410,8412,8504,8509,8517,8528,8532,8556,8559,8561,8593,8613,8638,8691,8753,8754,8763,8797]},{"id":"c020","kind":"lab","titles":{"id":"Pengaduk, Penghancur, Pencampur","en":"Stirring, grinding and mixing","ms":"Pengacauan, pengisaran dan pencampuran","fr":"Agitation, broyage et mélange","es":"Agitación, trituración y mezcla"},"keys":[1020,1026,1042,1048,1052,1064,1075,1136,1141,1159,1177,1215,1256,1284,1287,1348,1363,1369,1375,1378,1379,1384,1385,1404,1408,1412,1418,1421,1424,1426,1430,1431,1435,1437,1446,1452,1454,1458,1469,1479,1485,1508,1554,1559,1570,1600,1630,1661,1666,1668,1671,1698,1699,1706,1711,1754,1780,1794,1805,1807,1823,1825,1839,1841,1852,1857,1870,1872,1874,1877,1885,1892,1897,1914,1924,1928,1930,1934,1938,1943,1952,1956,1963,1991,2000,2001,2011,2022,2023,2025,2080,2095,2097,2100,2127,2129,2133,2137,2141,2143,2149,2160,2166,2168,2191,2200,2202,2208,2209,2214,2215,2221,2242,2255,2266,2276,2280,2293,2353,2369,2437,2440,2444,2481,2585,2587,2588,2589,2591,2675,2717,2750,2761,2777,2820,2825,2839,2861,2901,2916,2923,2933,2940,2984,3010,3023,3029,3035,3058,3068,3114,3135,3138,3140,3190,3208,3213,3231,3293,3296,3298,3304,3348,3355,3356,3357,3358,3386,3430,3448,3475,3491,3494,3543,3545,3546,3549,3558,3559,3561,3566,3568,3571,3575,3577,3578,3583,3584,3586,3588,3592,3610,3617,3625,3627,3633,3636,3652,3761,3774,3826,3830,3831,3836,3848,3850,3860,3867,3871,3874,3889,3903,3919,3922,3936,3969,3975,3978,4007,4008,4011,4014,4021,4070,4074,4077,4145,4163,4171,4228,4232,4233,4239,4244,4248,4251,4275,4281,4291,4297,4302,4310,4329,4390,4399,4402,4403,4415,4436,4442,4471,4485,4490,4495,4497,4499,4506,4507,4508,4509,4510,4511,4606,4670,4695,4699,4702,4710,4732,4735,4736,4739,4751,4755,4776,4781,4786,4792,4808,4813,4816,4828,4834,4851,4856,4866,4881,4885,4892,4906,4987,5000,5042,5043,5077,5138,5142,5143,5150,5176,5187,5194,5212,5216,5232,5255,5262,5268,5269,5279,5301,5310,5316,5326,5346,5350,5361,5369,5374,5380,5387,5401,5408,5414,5419,5509,5529,5541,5547,5549,5561,5567,5571,5581,5587,5591,5597,5612,5620,5621,5622,5648,5678,5684,5686,5690,5696,5703,5720,5724,5731,5738,5747,5812,5813,5823,5830,5838,5841,5865,5882,5901,5903,5948,5952,5978,5981,5990,5992,5995,6009,6026,6071,6072,6084,6089,6090,6091,6092,6098,6100,6111,6112,6120,6121,6123,6144,6162,6171,6186,6194,6196,6203,6223,6272,6343,6369,6393,6405,6464,6477,6481,6487,6499,6538,6553,6556,6558,6566,6585,6586,6602,6626,6677,6716,6724,6759,6778,6789,6802,6808,6820,6830,6843,6844,6926,6980,6983,7005,7097,7118,7138,7145,7161,7167,7175,7179,7182,7218,7258,7286,7299,7311,7313,7314,7325,7329,7332,7333,7372,7392,7394,7402,7440,7465,7476,7502,7504,7507,7520,7534,7566,7567,7581,7596,7599,7604,7625,7627,7631,7634,7635,7640,7672,7686,7709,7721,7746,7767,7773,7776,7780,7781,7787,7788,7789,7797,7829,7845,7886,7902,7925,7929,7941,7953,7956,7963,8021,8066,8071,8115,8116,8124,8129,8131,8140,8182,8188,8192,8195,8308,8309,8310,8311,8312,8313,8314,8315,8316,8317,8318,8319,8336,8351,8372,8411,8448,8451,8506,8525,8529,8530,8553,8554,8589,8639,8666,8668,8702,8708,8711,8713,8716,8744,8746,8771,8777]},{"id":"c021","kind":"lab","titles":{"id":"Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan","en":"Cleaning, sterilization, sanitation and waste disposal","ms":"Pembersihan, pensterilan, sanitasi dan pelupusan sisa","fr":"Nettoyage, stérilisation, assainissement et élimination des déchets","es":"Limpieza, esterilización, saneamiento y eliminación de residuos"},"keys":[1027,1181,1269,1272,1372,1445,1453,1464,1467,1472,1494,1601,1635,1707,1719,1767,1860,1894,1923,1948,1966,2068,2169,2279,2288,2289,2292,2358,2442,2599,2601,2689,2922,2988,3284,3324,3345,3352,3480,3599,3605,3842,3853,3868,3973,4067,4242,4347,4352,4460,4521,4586,4603,4609,4855,4861,4873,4877,4884,4891,4897,4901,4910,4986,4990,5017,5038,5046,5073,5079,5189,5253,5261,5626,5692,5707,5718,5730,5735,5749,5916,6096,6097,6204,6205,6311,6384,6404,6630,6642,6689,6706,6773,6819,6825,6893,6936,6963,6971,7011,7040,7043,7149,7170,7180,7257,7297,7352,7397,7449,7471,7561,7644,7708,7710,7719,7785,7786,7864,7867,7913,8053,8128,8181,8190,8229,8245,8343,8468,8496,8508,8588,8715,8828]},{"id":"c022","kind":"lab","titles":{"id":"Meja, Lemari Area Bersih","en":"Tables and cabinets for clean areas","ms":"Meja dan kabinet untuk kawasan bersih","fr":"Tables et armoires pour zones propres","es":"Mesas y armarios para zonas limpias"},"keys":[1028,1034,1038,1047,1059,1107,1216,1246,1262,1285,1288,1441,1451,1503,1509,1510,1512,1515,1548,1643,1653,1665,1704,1717,1723,1728,1732,1733,1735,1737,1738,1746,1774,1822,1836,1843,1846,1862,1985,1990,1995,2043,2055,2061,2069,2070,2090,2108,2110,2111,2164,2223,2258,2275,2287,2372,2377,2380,2418,2429,2431,2460,2463,2468,2475,2534,2564,2566,2603,2612,2614,2624,2645,2692,2704,2943,2948,3032,3063,3079,3121,3192,3219,3224,3225,3330,3333,3335,3370,3376,3385,3399,3435,3451,3482,3484,3485,3499,3507,3511,3519,3597,3623,3626,3631,3672,3742,3744,3806,3857,3863,3873,3875,3879,3952,3988,3990,4102,4105,4107,4139,4264,4273,4279,4284,4290,4293,4301,4304,4363,4382,4406,4414,4453,4468,4484,4570,4578,4585,4592,4611,4614,4618,4720,4725,4726,4729,4743,4754,4758,4759,4774,4804,4820,4826,4833,4842,4865,4890,4900,4942,4959,4994,5074,5132,5136,5137,5153,5154,5165,5169,5171,5175,5196,5215,5221,5224,5230,5236,5240,5242,5248,5299,5308,5314,5317,5324,5333,5344,5353,5360,5385,5389,5396,5400,5406,5417,5425,5505,5521,5527,5530,5540,5555,5576,5580,5596,5605,5607,5644,5649,5667,5674,5676,5695,5697,5710,5733,5741,5833,5851,5856,5864,5876,5879,5886,5899,5902,5908,5941,5946,6004,6008,6011,6022,6032,6103,6115,6134,6143,6150,6179,6181,6183,6184,6193,6197,6210,6239,6261,6264,6275,6276,6282,6312,6315,6322,6323,6326,6330,6332,6356,6362,6366,6368,6374,6382,6415,6417,6474,6562,6583,6592,6604,6628,6633,6719,6721,6729,6749,6754,6757,6763,6766,6769,6771,6781,6785,6788,6863,6896,6902,6905,6930,6941,6960,6982,7004,7006,7010,7038,7077,7083,7096,7140,7152,7153,7184,7249,7270,7282,7288,7291,7365,7368,7390,7395,7403,7407,7418,7423,7425,7486,7495,7553,7564,7584,7593,7595,7615,7616,7617,7666,7671,7677,7764,7794,7800,7802,7868,7871,7874,7877,7890,7891,7919,7950,7954,8013,8051,8059,8082,8120,8236,8364,8366,8379,8416,8495,8531,8601,8622,8657,8659,8663,8692,8704,8729,8798,8799,8813,8821,8825,8827,8829]},{"id":"c023","kind":"lab","titles":{"id":"Fraksinasi, Separasi, Ekstraksi, Filtrasi","en":"Fractionation, separation, extraction and filtration","ms":"Pemeringkatan, pemisahan, pengekstrakan dan penurasan","fr":"Fractionnement, séparation, extraction et filtration","es":"Fraccionamiento, separación, extracción y filtración"},"keys":[1031,1036,1062,1067,1109,1121,1200,1264,1267,1270,1273,1358,1390,1398,1407,1428,1475,1478,1480,1484,1488,1493,1506,1521,1522,1525,1528,1531,1535,1542,1543,1547,1551,1564,1569,1607,1648,1660,1667,1670,1683,1684,1716,1742,1745,1747,1763,1764,1778,1783,1787,1788,1793,1812,1845,1865,1875,1879,1882,1898,1929,1935,1960,1961,1962,1973,1974,1975,1978,1994,2035,2039,2044,2053,2060,2063,2076,2077,2084,2089,2093,2096,2103,2114,2116,2122,2136,2140,2154,2220,2225,2228,2238,2254,2264,2278,2283,2294,2295,2298,2315,2322,2325,2362,2385,2386,2412,2426,2438,2443,2446,2448,2449,2462,2467,2480,2532,2535,2538,2543,2545,2548,2549,2608,2617,2620,2623,2627,2650,2653,2654,2672,2677,2694,2752,2768,2772,2788,2795,2796,2813,2814,2824,2829,2840,2844,2850,2852,2853,2864,2870,2873,2877,2906,2908,2910,2925,2929,2949,2956,2974,2992,2999,3003,3015,3025,3026,3040,3044,3062,3122,3157,3180,3205,3212,3232,3233,3236,3237,3239,3240,3246,3248,3250,3251,3254,3256,3262,3267,3269,3300,3306,3346,3372,3388,3394,3405,3414,3443,3458,3469,3486,3487,3488,3492,3504,3506,3515,3522,3632,3639,3671,3690,3697,3701,3722,3753,3757,3763,3765,3773,3793,3794,3801,3825,3829,3858,3859,3870,3884,3905,3913,3923,3942,3944,3954,3959,3974,3985,3993,3996,4000,4002,4003,4005,4012,4029,4035,4040,4060,4108,4115,4143,4147,4148,4149,4227,4235,4237,4254,4255,4256,4258,4266,4272,4296,4328,4375,4386,4389,4401,4413,4458,4488,4489,4516,4519,4534,4540,4591,4617,4657,4672,4704,4750,4795,4800,4812,4860,4869,4883,4918,4922,4926,4944,4962,4970,4985,4997,5052,5158,5247,5251,5264,5270,5273,5298,5313,5332,5343,5536,5560,5570,5650,5660,5811,5855,5875,5878,5885,5911,6023,6057,6073,6087,6164,6174,6177,6200,6220,6226,6247,6273,6287,6391,6398,6414,6541,6548,6565,6576,6599,6613,6624,6625,6639,6654,6699,6700,6733,6739,6741,6751,6756,6761,6798,6806,6824,6841,6847,6852,6865,6871,6907,6911,6925,6927,6932,6937,6939,6951,6967,7029,7033,7035,7042,7047,7054,7055,7060,7068,7102,7186,7187,7189,7194,7203,7229,7252,7255,7284,7315,7350,7361,7364,7374,7381,7386,7388,7422,7431,7432,7444,7448,7467,7472,7508,7513,7530,7576,7592,7602,7603,7609,7620,7621,7622,7638,7642,7656,7660,7688,7690,7691,7699,7711,7743,7779,7791,7805,7807,7811,7827,7846,7876,7894,7928,7932,7939,7943,7966,7967,7971,7972,7995,7997,8002,8034,8045,8056,8061,8062,8090,8092,8107,8127,8137,8194,8197,8210,8213,8242,8290,8291,8338,8341,8352,8359,8392,8393,8398,8399,8420,8425,8450,8462,8463,8471,8512,8516,8519,8537,8595,8637,8654,8655,8660,8689,8690,8698,8705,8707,8710,8724,8731,8743,8745,8790,8794,8801,8802]},{"id":"c024","kind":"lab","titles":{"id":"Bioteknologi","en":"Biotechnology","ms":"Bioteknologi","fr":"Biotechnologie","es":"Biotecnología"},"keys":[1049,1058,1161,1182,1207,1209,1231,1389,1400,1402,1405,1413,1415,1422,1427,1433,1439,1449,1482,1504,1530,1555,1557,1560,1577,1578,1627,1633,1647,1676,1701,1722,1724,1726,1734,1739,1751,1756,1757,1760,1815,1842,1880,1900,1903,1906,1977,1981,1982,1983,1997,2015,2019,2046,2048,2088,2112,2120,2130,2138,2144,2150,2163,2189,2239,2243,2246,2324,2327,2334,2340,2341,2343,2345,2349,2350,2354,2356,2359,2450,2456,2469,2557,2561,2567,2630,2656,2681,2713,2715,2725,2728,2755,2762,2773,2776,2778,2800,2821,2826,2854,2867,2872,2875,2876,2878,2907,2913,2952,2953,2958,2961,3000,3001,3002,3033,3051,3085,3143,3156,3165,3200,3202,3204,3206,3220,3249,3273,3320,3361,3397,3401,3407,3437,3497,3498,3500,3512,3557,3567,3606,3612,3642,3645,3648,3670,3676,3707,3711,3712,3713,3724,3726,3729,3748,3749,3751,3759,3777,3780,3782,3798,3833,3837,3846,3856,3861,3862,3898,3899,3930,3957,3961,3984,3998,4009,4015,4019,4025,4027,4030,4044,4046,4048,4054,4076,4078,4110,4114,4120,4126,4127,4152,4155,4156,4166,4170,4179,4181,4188,4191,4192,4194,4238,4278,4308,4369,4426,4429,4477,4483,4494,4502,4522,4543,4561,4562,4577,4590,4598,4665,4671,4674,4678,4708,4719,4728,4868,4875,4882,4909,4917,4927,4929,4945,4967,4988,4996,4999,5002,5036,5044,5047,5130,5205,5209,5246,5292,5307,5312,5323,5331,5342,5348,5359,5386,5399,5424,5627,5641,5669,5694,5712,5726,5834,5837,5842,5892,5907,6021,6135,6165,6211,6224,6252,6307,6336,6341,6349,6403,6413,6461,6542,6611,6641,6648,6661,6732,6738,6742,6804,6822,6868,6916,6933,6952,6973,6992,7007,7012,7014,7016,7039,7062,7064,7098,7101,7109,7110,7113,7122,7127,7128,7159,7191,7200,7205,7207,7208,7220,7268,7289,7307,7334,7340,7367,7424,7427,7430,7437,7515,7528,7533,7571,7574,7580,7647,7649,7658,7659,7661,7683,7697,7769,7799,7832,7850,7884,7896,7918,7927,7998,8007,8019,8039,8083,8096,8123,8150,8217,8223,8240,8241,8271,8279,8327,8328,8339,8354,8361,8367,8424,8447,8464,8513,8518,8521,8526,8527,8535,8538,8564,8598,8599,8600,8665,8687,8693,8696,8700,8712,8719,8733,8747,8793,8812]},{"id":"c025","kind":"lab","titles":{"id":"Peralatan Analisa Lingkungan","en":"Environmental analysis equipment","ms":"Peralatan analisis alam sekitar","fr":"Matériel d’analyse environnementale","es":"Equipos de análisis ambiental"},"keys":[1077,1168,1175,1286,1300,1371,1377,1394,1396,1436,1468,1473,1481,1498,1536,1571,1575,1581,1588,1594,1598,1605,1679,1682,1690,1761,1771,1818,1819,1844,1859,1915,1944,1949,1954,1958,2021,2050,2072,2075,2165,2193,2222,2235,2252,2267,2268,2302,2310,2384,2415,2417,2420,2433,2436,2464,2472,2476,2491,2533,2559,2562,2577,2582,2631,2646,2647,2670,2699,2700,2710,2718,2734,2746,2786,2793,2802,2803,2808,2812,2848,2860,2903,2904,2905,2918,2945,2947,2971,2993,2996,3072,3106,3107,3109,3116,3126,3130,3133,3149,3178,3185,3197,3244,3281,3283,3315,3316,3317,3318,3322,3325,3329,3368,3382,3393,3400,3436,3439,3453,3456,3489,3510,3531,3668,3687,3688,3692,3709,3716,3730,3734,3792,3805,3811,3815,3821,3844,3872,3914,3926,3994,3995,4006,4063,4093,4095,4099,4109,4146,4172,4231,4246,4261,4318,4351,4377,4380,4381,4385,4438,4445,4463,4472,4479,4496,4501,4572,4587,4616,4656,4664,4713,4714,4857,4871,4886,4895,4919,4932,4938,4940,4947,4965,4966,4978,4995,5037,5041,5051,5062,5072,5202,5203,5204,5272,5275,5629,5632,5634,5662,5665,5668,5693,5704,5708,5714,5739,5904,5914,6067,6138,6199,6206,6240,6251,6268,6305,6327,6381,6467,6472,6544,6644,6657,6672,6674,6686,6688,6703,6747,6834,6848,6856,6859,6862,6912,6923,6946,6954,6958,6959,6974,6981,6986,7018,7050,7059,7076,7085,7095,7160,7162,7188,7219,7225,7248,7250,7275,7278,7285,7294,7304,7319,7393,7396,7428,7435,7509,7655,7695,7714,7723,7736,7830,7851,7892,7893,7900,7912,7984,7993,8058,8075,8081,8086,8087,8102,8105,8138,8155,8177,8180,8184,8270,8272,8304,8305,8329,8414,8446,8501,8582,8583,8614,8694,8695,8720,8755,8791]},{"id":"c026","kind":"lab","titles":{"id":"Pemanas, Pendingin, Kotak Pendingin","en":"Heating, cooling and insulated boxes","ms":"Pemanasan, penyejukan dan kotak berpenebat","fr":"Chauffage, refroidissement et glacières","es":"Calefacción, refrigeración y cajas isotérmicas"},"keys":[1090,1098,1160,1166,1193,1202,1206,1214,1233,1237,1239,1276,1373,1374,1376,1387,1416,1461,1465,1466,1483,1486,1487,1489,1492,1495,1497,1500,1505,1517,1520,1526,1533,1613,1621,1639,1677,1685,1691,1694,1697,1721,1731,1740,1770,1792,1797,1801,1817,1833,1851,1942,1967,1970,1988,2034,2042,2081,2087,2098,2212,2217,2229,2230,2261,2273,2277,2319,2371,2376,2424,2441,2445,2447,2451,2452,2454,2459,2470,2530,2580,2594,2600,2602,2605,2611,2693,2695,2719,2771,2838,2849,2865,2896,2919,2936,2937,2941,2995,3013,3017,3036,3037,3081,3098,3101,3131,3207,3211,3218,3303,3310,3323,3326,3327,3359,3369,3374,3378,3395,3398,3415,3432,3449,3468,3478,3479,3481,3503,3505,3513,3556,3590,3594,3604,3607,3613,3616,3618,3619,3643,3654,3655,3771,3812,3838,3845,3865,3880,3888,3890,3900,3920,3929,3947,3972,3981,4033,4037,4064,4065,4103,4137,4141,4154,4185,4247,4250,4274,4280,4393,4394,4395,4398,4407,4419,4452,4459,4470,4478,4481,4482,4542,4571,4581,4593,4599,4602,4608,4622,4663,4681,4684,4686,4690,4691,4696,4700,4705,4717,4723,4724,4727,4734,4738,4748,4780,4791,4827,4849,4870,4872,4876,4880,4993,4998,5003,5009,5010,5050,5155,5159,5166,5179,5180,5211,5213,5231,5244,5300,5309,5315,5318,5325,5334,5345,5349,5357,5365,5373,5407,5413,5418,5506,5514,5517,5537,5546,5566,5577,5586,5590,5599,5608,5611,5636,5642,5661,5666,5671,5691,5717,5723,5727,5734,5736,5742,5753,5846,5858,5860,5893,5895,5912,5913,5947,5956,5970,5977,6007,6017,6019,6024,6027,6037,6058,6062,6082,6093,6099,6110,6119,6145,6151,6227,6250,6267,6270,6335,6338,6348,6363,6365,6380,6383,6389,6394,6395,6397,6418,6476,6552,6557,6570,6573,6579,6584,6600,6612,6634,6713,6723,6736,6762,6772,6787,6801,6858,6861,6866,6947,6969,6979,6993,7031,7046,7051,7136,7171,7174,7276,7300,7345,7351,7362,7369,7371,7375,7382,7398,7410,7412,7414,7417,7447,7450,7469,7517,7563,7572,7575,7590,7606,7641,7646,7652,7684,7685,7747,7771,7822,7872,7880,7885,7887,7945,7948,7952,7955,7961,7991,8016,8018,8067,8079,8243,8244,8247,8288,8296,8332,8345,8385,8423,8465,8510,8511,8635,8714,8722,8723,8725,8742,8748,8752,8756,8757,8781,8796]},{"id":"c027","kind":"lab","titles":{"id":"Uji Air, Tanah","en":"Water and soil testing","ms":"Pengujian air dan tanah","fr":"Analyse de l’eau et des sols","es":"Análisis de aguas y suelos"},"keys":[1265,1298,1299,1302,1305,1309,1311,1313,1314,1315,1317,1319,1325,1328,1330,1334,1341,1342,1429,1511,1516,1518,1523,1529,1606,1618,1624,1659,1730,1753,1759,1821,1828,1850,1858,1939,2006,2026,2051,2086,2173,2174,2185,2186,2224,2296,2308,2320,2352,2477,2487,2489,2494,2496,2498,2499,2500,2505,2508,2511,2512,2531,2537,2539,2584,2597,2609,2618,2619,2621,2634,2635,2639,2641,2642,2651,2682,2736,2737,2749,2753,2856,2863,2879,2912,3048,3054,3084,3160,3226,3278,3336,3457,3476,3490,3518,3521,3528,3685,3706,3839,3909,3924,3928,3960,3964,3968,3980,3987,3991,4057,4084,4088,4269,4337,4424,4428,4464,4526,4589,4597,4601,4610,4613,4658,4660,4689,4693,4716,4852,4941,4981,4989,4992,5054,5057,5060,5214,5218,5227,5238,5282,5628,5652,5716,5732,5819,5825,5905,5909,6014,6069,6216,6325,6331,6339,6371,6376,6378,6387,6462,6546,6627,6631,6711,6743,6748,6829,6938,6940,6948,6957,6999,7027,7044,7072,7105,7134,7144,7146,7147,7211,7215,7239,7331,7347,7470,7510,7554,7555,7651,7653,7713,7715,7732,7770,7857,7870,7873,7897,7924,7937,8009,8042,8047,8050,8095,8098,8121,8199,8205,8207,8211,8298,8299,8300,8466,8488,8489,8490,8491,8499,8505,8540,8591,8699,8718,8758,8775]},{"id":"c028","kind":"lab","titles":{"id":"Pemurnian Air, Produk Terkait","en":"Water purification and related products","ms":"Penulenan air dan produk berkaitan","fr":"Purification de l’eau et produits associés","es":"Purificación de agua y productos relacionados"},"keys":[1312,1321,1332,1380,1383,1447,1457,1459,1462,1490,1623,1702,1932,1937,1965,1987,2064,2240,2244,2290,2367,2479,2527,2684,2687,2868,2978,3073,3117,3119,3292,3308,3313,3390,3596,3784,3854,3855,4017,4073,4165,4234,4339,4342,4433,4435,4461,4600,4615,4619,4623,4850,4920,5018,5071,5188,5222,5659,5728,5746,5750,5881,6213,6390,6638,6645,6649,6650,6676,6752,6818,6837,6888,6891,6965,6977,7034,7036,7256,7421,7443,7497,7506,7643,7703,7716,7717,7862,8118,8330,8409,8413,8417,8419,8584,8623,8686,8778]},{"id":"c029","kind":"lab","titles":{"id":"Alat dan Perlengkapan Laboratorium","en":"Laboratory instruments and supplies","ms":"Peralatan dan kelengkapan makmal","fr":"Instruments et fournitures de laboratoire","es":"Instrumentos y suministros de laboratorio"},"keys":[8246,8426,8427,8428,8429,8430,8431,8432,8433,8434,8435,8436,8437,8438,8439,8440,8441,8442,8541,8542,8543,8544,8545,8546,8547,8548,8549,8550,8551,8552,8565,8566,8567,8568,8569,8570,8571,8572,8573,8574,8575,8576,8577,8578,8579,8580,8581,8670,8671,8672,8673,8674,8675,8676,8677,8678,8679,8680,8681,8682,8683,8684,8685]},{"id":"c030","kind":"perfume","titles":{"id":"Vial sampel","en":"Sample vial","ms":"Vial sampel","fr":"Échantillon en fiole","es":"Vial de muestra"},"keys":[1,2,3,4,5,6,7,8,9,10,20,23,26,27,35,74,110,120,122,123,126,142,143,144,145,146,147,148,149,150,167,182,185,186,187,189,207,208,5190,5192,5198,5204,5205,5214,5217,5218,5219,5220,5221,5222,5223,5224,5226,5227,5233,5234,5238,5240,5243,5248,5300,5304,5305,5306,5307,5308,5375,5380,5382,5383,5393,5405,5406,5407,5408,5413,5419,5422,5424,5428,5432,5439,5444,5448,5452,5456,5462,5466,5482,5496,5497,5498,5499,5500,5501,5502,5503,5504,5505,5516,5526,5527,5528,5531,5535,5572,5579,5587,5590,5594,5716,5741,5743,5746,5748,5750,5752,5754,5756,5758,5760,5762,5764,5765,5767,5769,5771,5773,5775,5777,5778,5811,5812,5813,5814,5815,5816,5817,5818,5819,5820,5821,5822,5823,5824,5825,5826,5827,5828,5829,5830,5831,5832,5833,5834,5840,5843,5845,5847,5852,5853,5854,5855,5856,5857,5858,5859,5860,5861,5862,5863,5864,5865,5866,5867,5868,5869,5870,5871,5982,6023,6026,6036,6068,6070,6090,6091,6092,6110,6267,6277,6340,6423,6494,6658,6836,6868,6942,6943,6944,6945,6946,6947,6948,6949,6950,6951,6952,6953,6954,6955,6956,6957,6958,6959,6960,6995,7014,7015,7016,7017,7018,7019,7020,7021,7022,7023,7024,7025,7026,7027,7028,7029,7030,7031,7032,7041,7042,7043,7044,7046,7047,7048,7053,7060,7062,7065,7107,7186,7203,7210,7211,7212,7213,7214,7215,7218,7289,7290,7295,7331,7332,7333,7334,7335,7336,7337,7338,7343,7344,7345,7346,7347,7348,7349,7350,7351,7352,7353,7354,7355,7356,7357,7358,7359,7360,7361,7362,7363,7364,7365,7366,7367,7368,7369,7370,7371,7372,7373,7374,7375,7376,7378,7379,7395,7396,7397,7398,7490,7926,7927,7936,7968,7995,8117,8170,8260,8266,8347,8893,8894,8895,8979,9090,9091,9122]},{"id":"c031","kind":"perfume","titles":{"id":"Semprotan tubuh","en":"Body mist","ms":"Semburan badan","fr":"Brume corporelle","es":"Bruma corporal"},"keys":[11,5731,5732,5733,5734,5735,5736,6171,6172]},{"id":"c032","kind":"perfume","titles":{"id":"Aksesori parfum","en":"Fragrance accessory","ms":"Aksesori wangian","fr":"Accessoire de parfumerie","es":"Accesorio de perfumería"},"keys":[12,8211]},{"id":"c033","kind":"perfume","titles":{"id":"Tester","en":"Tester","ms":"Penguji wangian","fr":"Testeur","es":"Probador"},"keys":[13,14,17,24,28,29,30,32,33,37,38,41,43,49,57,65,67,68,76,78,81,82,83,88,92,94,96,97,99,100,101,102,103,105,106,109,111,112,113,114,118,121,134,135,136,139,140,141,154,155,156,157,159,161,162,177,178,179,194,195,197,206,209,210,211,213,216,218,222,223,224,5193,5194,5196,5197,5199,5202,5206,5208,5209,5210,5211,5212,5213,5225,5228,5229,5230,5231,5232,5239,5241,5244,5246,5249,5250,5251,5252,5253,5255,5256,5257,5258,5262,5263,5264,5265,5267,5268,5269,5270,5271,5272,5273,5274,5275,5276,5277,5278,5282,5285,5286,5287,5288,5291,5292,5294,5299,5302,5303,5314,5319,5320,5365,5373,5376,5378,5381,5384,5389,5391,5394,5402,5403,5409,5410,5411,5412,5414,5418,5421,5426,5433,5436,5437,5441,5443,5450,5455,5464,5467,5469,5470,5471,5472,5473,5474,5476,5477,5478,5479,5480,5481,5484,5486,5488,5489,5490,5491,5492,5493,5494,5495,5506,5507,5508,5513,5515,5517,5518,5519,5520,5521,5522,5523,5525,5529,5530,5532,5534,5536,5537,5538,5541,5542,5543,5544,5545,5546,5547,5548,5549,5550,5551,5552,5553,5554,5555,5556,5558,5559,5560,5562,5563,5564,5565,5566,5567,5568,5570,5573,5574,5575,5576,5577,5578,5580,5581,5582,5584,5585,5586,5588,5589,5595,5597,5598,5599,5600,5601,5604,5607,5608,5611,5613,5641,5642,5643,5644,5645,5646,5648,5649,5650,5651,5653,5654,5655,5656,5659,5660,5662,5663,5664,5665,5666,5667,5668,5669,5670,5672,5673,5674,5675,5676,5678,5679,5680,5681,5682,5683,5684,5685,5687,5688,5689,5690,5691,5692,5693,5695,5703,5705,5707,5708,5709,5710,5712,5713,5714,5715,5721,5722,5723,5724,5725,5779,5781,5785,5786,5787,5789,5790,5791,5792,5793,5794,5795,5796,5797,5798,5799,5800,5801,5802,5803,5805,5806,5807,5808,5809,5810,5835,5836,5837,5838,5839,5841,5842,5848,5849,5850,5851,5872,5873,5875,5878,5888,5986,5988,5990,5994,5999,6000,6001,6003,6004,6006,6007,6008,6009,6011,6013,6014,6016,6017,6018,6019,6020,6021,6022,6024,6025,6030,6032,6034,6037,6038,6039,6040,6041,6042,6043,6044,6045,6046,6047,6064,6069,6071,6073,6075,6077,6078,6079,6080,6081,6084,6085,6086,6087,6089,6102,6104,6106,6107,6111,6112,6113,6115,6116,6121,6128,6142,6145,6148,6152,6153,6154,6157,6158,6160,6161,6163,6164,6169,6170,6175,6178,6179,6180,6190,6191,6192,6194,6195,6202,6205,6207,6209,6211,6214,6215,6216,6218,6220,6223,6226,6235,6236,6237,6238,6240,6241,6244,6250,6252,6253,6254,6255,6256,6257,6259,6261,6262,6263,6268,6270,6271,6273,6274,6276,6283,6286,6293,6295,6296,6299,6301,6303,6305,6308,6310,6312,6313,6314,6315,6316,6322,6323,6324,6325,6326,6327,6329,6330,6333,6337,6350,6352,6355,6357,6360,6362,6364,6373,6376,6377,6380,6382,6383,6398,6400,6401,6402,6405,6406,6407,6409,6410,6419,6422,6425,6426,6428,6429,6431,6452,6458,6460,6461,6463,6465,6466,6469,6471,6472,6473,6474,6475,6476,6479,6482,6485,6486,6489,6491,6498,6504,6508,6511,6512,6514,6516,6518,6521,6522,6523,6527,6536,6537,6538,6543,6546,6548,6549,6550,6551,6552,6553,6555,6556,6557,6558,6559,6562,6563,6564,6565,6566,6567,6570,6571,6572,6573,6580,6582,6583,6584,6585,6586,6587,6589,6603,6605,6606,6609,6612,6614,6621,6627,6628,6629,6633,6635,6636,6637,6638,6639,6640,6641,6642,6643,6645,6646,6648,6652,6653,6654,6659,6660,6667,6669,6671,6672,6673,6676,6686,6691,6692,6693,6694,6698,6714,6715,6717,6719,6720,6723,6727,6728,6729,6730,6731,6732,6735,6736,6749,6752,6753,6755,6758,6762,6763,6764,6767,6768,6769,6772,6776,6777,6779,6780,6795,6799,6800,6803,6804,6806,6819,6821,6823,6825,6828,6832,6833,6834,6835,6839,6840,6841,6844,6845,6853,6854,6856,6858,6861,6865,6880,6881,6882,6887,6891,6895,6896,6897,6898,6899,6901,6902,6903,6904,6905,6906,6907,6924,6928,6932,6933,6937,6938,6939,6941,6962,6963,6966,6968,6970,6972,6975,6979,6981,6983,6984,6987,6988,6989,6994,6996,6997,6999,7000,7002,7003,7004,7005,7006,7007,7008,7009,7010,7011,7012,7036,7049,7051,7052,7054,7055,7057,7058,7059,7061,7106,7108,7109,7110,7111,7112,7117,7119,7125,7127,7129,7137,7138,7140,7142,7143,7145,7166,7171,7175,7178,7181,7185,7196,7199,7200,7201,7202,7205,7208,7209,7216,7217,7219,7220,7221,7222,7223,7281,7284,7294,7296,7306,7309,7312,7313,7314,7315,7318,7321,7322,7324,7326,7329,7330,7340,7342,7377,7380,7381,7382,7383,7384,7385,7386,7387,7388,7389,7390,7391,7392,7393,7394,7408,7410,7411,7469,7470,7482,7486,7493,7494,7514,7563,7903,7904,7906,7907,7909,7912,7913,7914,7915,7916,7918,7919,7922,7924,7925,7930,7933,7945,7952,7955,7957,7959,7964,8020,8033,8040,8042,8043,8044,8050,8059,8062,8064,8065,8079,8081,8101,8102,8103,8104,8106,8107,8108,8109,8112,8120,8121,8122,8123,8125,8126,8127,8129,8131,8150,8152,8158,8167,8168,8169,8172,8173,8174,8175,8176,8177,8192,8195,8206,8208,8225,8229,8265,8267,8269,8274,8297,8300,8305,8314,8316,8320,8322,8326,8332,8335,8340,8346,8348,8349,8356,8357,8359,8369,8381,8385,8404,8405,8415,8419,8423,8426,8432,8433,8438,8441,8448,8449,8454,8456,8457,8461,8466,8476,8477,8480,8490,8505,8523,8526,8528,8529,8552,8553,8559,8563,8568,8570,8572,8574,8576,8582,8588,8591,8595,8603,8607,8612,8628,8631,8640,8649,8663,8667,8671,8673,8682,8683,8684,8686,8702,8705,8706,8707,8742,8752,8753,8754,8756,8774,8787,8810,8812,8820,8824,8833,8834,8835,8837,8838,8841,8859,8928,8931,8938,8943,8944,8947,8965,8967,8988,8996,9001,9007,9034,9037,9045,9046,9047,9073,9081,9086,9089,9094,9113,9187,9190,9194,9210,9213,9214,9222]},{"id":"c034","kind":"perfume","titles":{"id":"Botol reguler","en":"Regular bottle","ms":"Botol biasa","fr":"Flacon standard","es":"Frasco estándar"},"keys":[15,18,19,22,25,31,34,40,46,62,63,64,66,79,80,84,86,87,89,90,98,104,108,117,125,127,129,131,138,151,152,158,160,170,171,174,175,184,191,199,200,202,203,204,212,214,215,219,225,5191,5200,5201,5203,5207,5235,5236,5237,5242,5245,5259,5260,5261,5279,5280,5281,5283,5290,5293,5295,5296,5297,5298,5301,5309,5310,5311,5312,5313,5366,5367,5368,5369,5370,5372,5388,5390,5395,5396,5397,5398,5399,5417,5427,5430,5431,5440,5442,5445,5447,5454,5458,5463,5475,5485,5509,5510,5511,5512,5514,5539,5540,5557,5561,5571,5583,5591,5592,5593,5596,5602,5606,5610,5612,5614,5615,5616,5617,5618,5619,5620,5621,5622,5623,5624,5625,5626,5627,5628,5629,5630,5631,5632,5633,5634,5635,5636,5637,5638,5639,5640,5647,5652,5657,5658,5677,5696,5697,5698,5699,5700,5701,5702,5711,5726,5729,5737,5738,5740,5780,5782,5783,5784,5788,5804,5874,5876,5879,5880,5881,5883,5884,5885,5886,5887,5889,5890,5983,5995,5996,5997,6010,6012,6015,6048,6049,6050,6051,6052,6066,6072,6083,6094,6095,6096,6097,6098,6099,6100,6101,6103,6105,6108,6109,6114,6117,6118,6119,6120,6122,6127,6129,6130,6131,6132,6133,6134,6135,6136,6137,6138,6139,6140,6141,6143,6144,6146,6147,6149,6150,6151,6155,6156,6159,6162,6165,6166,6167,6168,6173,6176,6177,6181,6182,6183,6184,6185,6186,6187,6188,6189,6193,6196,6197,6199,6200,6201,6203,6204,6206,6208,6210,6212,6213,6217,6219,6221,6222,6224,6225,6227,6228,6229,6230,6231,6232,6233,6234,6239,6242,6243,6245,6246,6247,6248,6249,6251,6258,6260,6264,6265,6266,6272,6275,6278,6279,6280,6281,6282,6284,6285,6287,6288,6289,6290,6291,6292,6297,6298,6300,6302,6304,6306,6307,6309,6311,6317,6318,6319,6320,6321,6328,6331,6334,6335,6336,6338,6339,6349,6351,6353,6354,6356,6358,6359,6361,6363,6365,6366,6367,6368,6369,6370,6371,6372,6374,6375,6378,6379,6381,6384,6385,6386,6387,6388,6389,6390,6391,6392,6393,6394,6395,6396,6397,6399,6404,6408,6411,6412,6413,6415,6416,6417,6418,6420,6421,6424,6427,6430,6432,6433,6434,6435,6436,6437,6438,6439,6440,6441,6442,6443,6444,6445,6446,6447,6448,6449,6450,6451,6453,6454,6455,6456,6459,6462,6464,6467,6468,6470,6477,6478,6480,6481,6483,6484,6487,6488,6490,6492,6493,6495,6496,6497,6499,6500,6501,6502,6503,6505,6506,6507,6509,6510,6513,6515,6517,6519,6520,6524,6525,6526,6528,6529,6530,6531,6532,6533,6534,6539,6540,6541,6542,6544,6545,6547,6554,6560,6561,6568,6569,6574,6575,6576,6577,6578,6579,6581,6588,6590,6591,6592,6593,6594,6595,6596,6597,6598,6599,6600,6601,6602,6604,6607,6608,6610,6611,6613,6615,6616,6617,6618,6619,6620,6622,6623,6624,6625,6626,6630,6634,6644,6647,6649,6650,6651,6655,6656,6657,6661,6662,6663,6664,6665,6666,6668,6670,6674,6675,6677,6678,6679,6680,6681,6682,6683,6684,6685,6687,6688,6689,6690,6695,6696,6697,6699,6700,6701,6702,6703,6709,6710,6711,6712,6713,6716,6718,6721,6722,6724,6725,6726,6733,6734,6737,6738,6739,6740,6741,6742,6743,6744,6745,6746,6747,6748,6750,6751,6754,6756,6757,6759,6760,6761,6765,6766,6770,6771,6773,6774,6775,6778,6781,6782,6783,6784,6786,6787,6788,6789,6790,6791,6792,6793,6794,6796,6797,6798,6801,6802,6805,6807,6808,6809,6810,6811,6812,6813,6814,6815,6816,6817,6818,6820,6822,6824,6826,6827,6829,6830,6831,6837,6838,6842,6843,6846,6847,6848,6849,6850,6851,6852,6855,6857,6859,6860,6862,6866,6867,6869,6870,6871,6872,6873,6874,6875,6876,6877,6878,6879,6883,6884,6885,6886,6888,6889,6890,6892,6893,6894,6900,6908,6909,6910,6911,6912,6913,6914,6915,6916,6917,6918,6919,6920,6921,6922,6923,6925,6926,6927,6929,6930,6931,6934,6935,6936,6940,6961,6964,6965,6967,6969,6971,6973,6974,6978,6980,6982,6985,6986,6990,6991,6992,6993,6998,7001,7013,7033,7034,7035,7038,7039,7040,7050,7063,7064,7066,7067,7068,7069,7070,7071,7072,7073,7074,7075,7076,7077,7078,7079,7080,7081,7082,7083,7084,7085,7086,7087,7088,7089,7090,7091,7092,7093,7094,7095,7096,7097,7098,7099,7100,7101,7102,7103,7104,7105,7113,7114,7115,7116,7118,7120,7121,7122,7123,7124,7126,7128,7130,7131,7132,7133,7134,7135,7136,7139,7141,7146,7147,7148,7149,7150,7151,7152,7153,7154,7157,7158,7163,7164,7165,7167,7169,7170,7176,7187,7188,7189,7190,7191,7192,7193,7194,7195,7197,7225,7232,7233,7234,7235,7236,7237,7238,7239,7240,7241,7242,7243,7244,7245,7246,7247,7248,7249,7250,7251,7252,7253,7254,7255,7256,7257,7258,7259,7260,7261,7262,7263,7264,7265,7266,7267,7268,7269,7270,7271,7272,7273,7274,7275,7276,7277,7278,7279,7280,7282,7283,7285,7286,7287,7288,7292,7293,7297,7317,7320,7339,7399,7400,7401,7402,7403,7404,7406,7407,7409,7413,7414,7415,7416,7417,7419,7420,7421,7422,7423,7424,7425,7426,7427,7428,7430,7432,7462,7466,7467,7468,7472,7474,7478,7479,7480,7481,7483,7484,7485,7488,7491,7492,7495,7497,7498,7499,7500,7501,7502,7503,7504,7511,7515,7517,7524,7527,7529,7531,7532,7533,7537,7539,7540,7557,7564,7565,7566,7567,7568,7569,7570,7878,7895,7896,7900,7905,7911,7920,7923,7928,7929,7931,7932,7934,7935,7937,7938,7939,7940,7941,7942,7943,7944,7946,7947,7948,7949,7950,7951,7953,7954,7956,7958,7960,7961,7962,7963,7976,7978,7980,7982,7983,7984,7985,7987,7990,7991,7992,7993,7994,7996,7998,7999,8000,8001,8002,8003,8011,8012,8013,8014,8019,8029,8031,8046,8067,8068,8070,8071,8073,8074,8080,8083,8084,8087,8090,8091,8092,8093,8094,8096,8097,8100,8105,8110,8111,8115,8116,8128,8130,8132,8142,8146,8151,8153,8154,8155,8156,8157,8166,8171,8178,8179,8183,8184,8185,8186,8187,8188,8189,8190,8191,8193,8194,8196,8197,8198,8199,8201,8202,8203,8204,8205,8209,8210,8212,8214,8215,8216,8217,8218,8219,8220,8221,8222,8223,8224,8227,8228,8253,8257,8259,8261,8262,8263,8264,8268,8270,8271,8272,8273,8275,8276,8277,8278,8279,8292,8296,8301,8303,8306,8307,8310,8313,8315,8321,8323,8325,8327,8329,8330,8333,8334,8336,8337,8338,8341,8342,8343,8351,8352,8355,8358,8360,8361,8362,8363,8364,8365,8366,8367,8368,8370,8371,8372,8373,8374,8375,8376,8377,8378,8379,8380,8382,8383,8384,8386,8387,8388,8389,8390,8391,8392,8393,8394,8395,8396,8397,8398,8399,8400,8401,8402,8403,8406,8407,8408,8409,8410,8411,8412,8413,8414,8416,8417,8418,8420,8421,8422,8424,8425,8427,8428,8429,8430,8431,8434,8435,8436,8437,8439,8440,8442,8443,8444,8445,8446,8447,8450,8451,8452,8453,8455,8458,8459,8460,8462,8463,8464,8465,8467,8468,8469,8470,8471,8472,8473,8474,8475,8478,8479,8481,8482,8483,8484,8485,8487,8488,8489,8491,8492,8493,8494,8495,8496,8497,8498,8499,8500,8501,8502,8503,8504,8506,8507,8508,8509,8510,8511,8512,8513,8514,8515,8516,8517,8518,8519,8520,8521,8522,8524,8525,8527,8530,8531,8532,8533,8534,8535,8536,8537,8538,8539,8540,8541,8542,8543,8544,8545,8546,8547,8548,8549,8550,8551,8554,8555,8556,8557,8558,8560,8561,8562,8564,8565,8566,8567,8569,8571,8573,8575,8577,8578,8580,8581,8583,8584,8585,8586,8587,8589,8590,8592,8593,8594,8596,8597,8598,8599,8600,8601,8602,8604,8605,8606,8608,8609,8610,8611,8613,8614,8615,8616,8617,8618,8619,8620,8621,8622,8623,8624,8625,8626,8627,8629,8630,8632,8633,8634,8635,8636,8637,8638,8639,8641,8643,8644,8645,8646,8647,8648,8650,8651,8652,8653,8654,8655,8656,8657,8658,8659,8660,8661,8662,8664,8665,8666,8668,8669,8670,8672,8674,8675,8676,8677,8678,8679,8680,8681,8685,8687,8688,8689,8690,8691,8692,8693,8694,8695,8696,8697,8698,8699,8700,8701,8703,8704,8708,8709,8710,8711,8712,8713,8714,8715,8716,8717,8718,8719,8720,8721,8722,8723,8724,8725,8726,8727,8728,8729,8730,8731,8732,8733,8734,8735,8736,8737,8738,8739,8740,8741,8743,8744,8745,8746,8747,8770,8771,8772,8773,8775,8776,8777,8778,8779,8780,8781,8782,8783,8784,8785,8786,8788,8789,8790,8791,8792,8793,8794,8795,8796,8797,8798,8799,8800,8801,8802,8803,8804,8805,8806,8807,8808,8809,8811,8813,8814,8815,8816,8817,8818,8819,8821,8822,8823,8825,8826,8827,8828,8829,8830,8831,8832,8836,8839,8842,8851,8852,8853,8854,8855,8856,8857,8858,8860,8861,8862,8863,8864,8865,8866,8868,8870,8873,8874,8878,8881,8887,8890,8896,8897,8898,8899,8900,8901,8902,8903,8904,8905,8906,8907,8909,8910,8911,8912,8913,8914,8915,8916,8917,8918,8919,8920,8921,8922,8923,8924,8925,8926,8927,8945,8951,8952,8953,8954,8957,8958,8960,8961,8962,8963,8964,8966,8968,8969,8970,8978,8980,8981,8982,8983,8984,8986,8987,8990,8994,8995,8997,8998,8999,9000,9002,9003,9004,9006,9008,9024,9025,9035,9036,9038,9039,9040,9041,9042,9043,9048,9049,9050,9056,9063,9065,9066,9067,9068,9069,9078,9079,9080,9084,9092,9093,9099,9106,9112,9115,9127,9129,9130,9136,9143,9144,9145,9148,9149,9150,9151,9152,9153,9154,9155,9156,9157,9158,9159,9160,9161,9163,9164,9165,9166,9167,9168,9170,9171,9172,9173,9174,9175,9176,9177,9178,9179,9180,9181,9182,9183,9184,9185,9186,9188,9189,9191,9192,9193,9195,9196,9197,9198,9199,9200,9201,9202,9203,9204,9205,9206,9207,9208,9209,9211,9212,9215,9216,9217,9218,9219,9220,9221,9223,9224,9225,9226,9227,9228]},{"id":"c035","kind":"perfume","titles":{"id":"Miniatur","en":"Miniature","ms":"Miniatur","fr":"Miniature","es":"Miniatura"},"keys":[16,36,42,44,45,50,51,53,55,59,73,93,115,116,119,124,130,132,153,163,165,166,168,169,172,176,180,181,183,188,190,192,193,196,5289,5371,5374,5377,5379,5386,5392,5416,5420,5434,5449,5453,5465,5487,5603,5605,5609,5719,5742,5744,5745,5747,5749,5751,5753,5755,5757,5759,5761,5763,5766,5768,5770,5772,5774,5776,5844,5893,5894,5895,5896,5897,5898,5899,5900,5901,5902,5903,5904,5905,5906,5907,5908,5909,5910,5911,5912,5913,5914,5915,5916,5917,5918,5919,5920,5921,5922,5923,5924,5925,5926,5927,5928,5929,5930,5931,5932,5933,5934,5935,5936,5937,5938,5939,5940,5941,5942,5943,5944,5945,5946,5947,5948,5949,5950,5951,5952,5953,5954,5955,5956,5957,5958,5959,5960,5961,5962,5963,5964,5965,5966,5967,5968,5969,5970,5971,5972,5973,5974,5975,5976,5977,5978,5979,5980,5981,5984,5985,5987,5991,5998,6002,6027,6028,6029,6031,6033,6035,6088,6093,6294,6704,6705,6706,6707,6708,7045,7156,7159,7160,7161,7162,7168,7172,7174,7179,7180,7184,7198,7204,7206,7207,7224,7291,7298,7299,7300,7301,7302,7303,7304,7305,7307,7310,7311,7316,7319,7323,7327,7341,7405,7528,7917,8086,8235,8280,8281,8282,8283,8284,8302,8304,8579,9064]},{"id":"c036","kind":"perfume","titles":{"id":"Segel rusak","en":"Damaged seal","ms":"Pengedap rosak","fr":"Scellé endommagé","es":"Precinto dañado"},"keys":[21,221]},{"id":"c037","kind":"perfume","titles":{"id":"Set hadiah","en":"Gift set","ms":"Set hadiah","fr":"Coffret cadeau","es":"Estuche de regalo"},"keys":[39,47,48,52,54,56,58,60,61,69,70,71,72,107,128,133,137,164,173,198,201,205,5195,5215,5216,5247,5254,5266,5284,5321,5322,5323,5324,5325,5326,5327,5328,5329,5330,5331,5332,5333,5334,5335,5336,5337,5338,5339,5340,5341,5342,5343,5344,5345,5346,5347,5348,5349,5350,5351,5352,5353,5354,5355,5356,5357,5358,5359,5360,5361,5362,5363,5364,5385,5387,5400,5404,5415,5423,5425,5429,5435,5438,5446,5451,5459,5460,5524,5533,5569,5661,5671,5686,5694,5706,5717,5718,5720,5846,5877,5882,5891,5892,6005,6065,6067,6076,6198,6403,6414,6457,6535,6785,6863,6864,6976,6977,7037,7056,7144,7155,7173,7177,7182,7183,7226,7227,7228,7229,7230,7231,7325,7328,7412,8004,8005,8006,8007,8008,8009,8047,8072,8098,8099,8148,8207,8486,9101,9102]},{"id":"c038","kind":"perfume","titles":{"id":"Deodoran","en":"Deodorant","ms":"Deodoran","fr":"Déodorant","es":"Desodorante"},"keys":[75,77,85,91,95,217,5318,5401,5457,5461,5468,5483,5704,5730,5989,5992,5993,6174,6332]},{"id":"c039","kind":"perfume","titles":{"id":"Kotak rusak","en":"Damaged carton","ms":"Kotak rosak","fr":"Boîte endommagée","es":"Caja dañada"},"keys":[220,5739]},{"id":"c040","kind":"perfume","titles":{"id":"Parfum dekant","en":"Decant","ms":"Wangian dekant","fr":"Décant de parfum","es":"Decant de perfume"},"keys":[226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000,1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1019,1020,1021,1022,1023,1024,1025,1026,1027,1028,1029,1030,1031,1032,1033,1034,1035,1036,1037,1038,1039,1040,1041,1042,1043,1044,1045,1046,1047,1048,1049,1050,1051,1052,1053,1054,1055,1056,1057,1058,1059,1060,1061,1062,1063,1064,1065,1066,1067,1068,1069,1070,1071,1072,1073,1074,1075,1076,1077,1078,1079,1080,1081,1082,1083,1084,1085,1086,1087,1088,1089,1090,1091,1092,1093,1094,1095,1096,1097,1098,1099,1100,1101,1102,1103,1104,1105,1106,1107,1108,1109,1110,1111,1112,1113,1114,1115,1116,1117,1118,1119,1120,1121,1122,1123,1124,1125,1126,1127,1128,1129,1130,1131,1132,1133,1134,1135,1136,1137,1138,1139,1140,1141,1142,1143,1144,1145,1146,1147,1148,1149,1150,1151,1152,1153,1154,1155,1156,1157,1158,1159,1160,1161,1162,1163,1164,1165,1166,1167,1168,1169,1170,1171,1172,1173,1174,1175,1176,1177,1178,1179,1180,1181,1182,1183,1184,1185,1186,1187,1188,1189,1190,1191,1192,1193,1194,1195,1196,1197,1198,1199,1200,1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1211,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1228,1229,1230,1231,1232,1233,1234,1235,1236,1237,1238,1239,1240,1241,1242,1243,1244,1245,1246,1247,1248,1249,1250,1251,1252,1253,1254,1255,1256,1257,1258,1259,1260,1261,1262,1263,1264,1265,1266,1267,1268,1269,1270,1271,1272,1273,1274,1275,1276,1277,1278,1279,1280,1281,1282,1283,1284,1285,1286,1287,1288,1289,1290,1291,1292,1293,1294,1295,1296,1297,1298,1299,1300,1301,1302,1303,1304,1305,1306,1307,1308,1309,1310,1311,1312,1313,1314,1315,1316,1317,1318,1319,1320,1321,1322,1323,1324,1325,1326,1327,1328,1329,1330,1331,1332,1333,1334,1335,1336,1337,1338,1339,1340,1341,1342,1343,1344,1345,1346,1347,1348,1349,1350,1351,1352,1353,1354,1355,1356,1357,1358,1359,1360,1361,1362,1363,1364,1365,1366,1367,1368,1369,1370,1371,1372,1373,1374,1375,1376,1377,1378,1379,1380,1381,1382,1383,1384,1385,1386,1387,1388,1389,1390,1391,1392,1393,1394,1395,1396,1397,1398,1399,1400,1401,1402,1403,1404,1405,1406,1407,1408,1409,1410,1411,1412,1413,1414,1415,1416,1417,1418,1419,1420,1421,1422,1423,1424,1425,1426,1427,1428,1429,1430,1431,1432,1433,1434,1435,1436,1437,1438,1439,1440,1441,1442,1443,1444,1445,1446,1447,1448,1449,1450,1451,1452,1453,1454,1455,1456,1457,1458,1459,1460,1461,1462,1463,1464,1465,1466,1467,1468,1469,1470,1471,1472,1473,1474,1475,1476,1477,1478,1479,1480,1481,1482,1483,1484,1485,1486,1487,1488,1489,1490,1491,1492,1493,1494,1495,1496,1497,1498,1499,1500,1501,1502,1503,1504,1505,1506,1507,1508,1509,1510,1511,1512,1513,1514,1515,1516,1517,1518,1519,1520,1521,1522,1523,1524,1525,1526,1527,1528,1529,1530,1531,1532,1533,1534,1535,1536,1537,1538,1539,1540,1541,1542,1543,1544,1545,1546,1547,1548,1549,1550,1551,1552,1553,1554,1555,1556,1557,1558,1559,1560,1561,1562,1563,1564,1565,1566,1567,1568,1569,1570,1571,1572,1573,1574,1575,1576,1577,1578,1579,1580,1581,1582,1583,1584,1585,1586,1587,1588,1589,1590,1591,1592,1593,1594,1595,1596,1597,1598,1599,1600,1601,1602,1603,1604,1605,1606,1607,1608,1609,1610,1611,1612,1613,1614,1615,1616,1617,1618,1619,1620,1621,1622,1623,1624,1625,1626,1627,1628,1629,1630,1631,1632,1633,1634,1635,1636,1637,1638,1639,1640,1641,1642,1643,1644,1645,1646,1647,1648,1649,1650,1651,1652,1653,1654,1655,1656,1657,1658,1659,1660,1661,1662,1663,1664,1665,1666,1667,1668,1669,1670,1671,1672,1673,1674,1675,1676,1677,1678,1679,1680,1681,1682,1683,1684,1685,1686,1687,1688,1689,1690,1691,1692,1693,1694,1695,1696,1697,1698,1699,1700,1701,1702,1703,1704,1705,1706,1707,1708,1709,1710,1711,1712,1713,1714,1715,1716,1717,1718,1719,1720,1721,1722,1723,1724,1725,1726,1727,1728,1729,1730,1731,1732,1733,1734,1735,1736,1737,1738,1739,1740,1741,1742,1743,1744,1745,1746,1747,1748,1749,1750,1751,1752,1753,1754,1755,1756,1757,1758,1759,1760,1761,1762,1763,1764,1765,1766,1767,1768,1769,1770,1771,1772,1773,1774,1775,1776,1777,1778,1779,1780,1781,1782,1783,1784,1785,1786,1787,1788,1789,1790,1791,1792,1793,1794,1795,1796,1797,1798,1799,1800,1801,1802,1803,1804,1805,1806,1807,1808,1809,1810,1811,1812,1813,1814,1815,1816,1817,1818,1819,1820,1821,1822,1823,1824,1825,1826,1827,1828,1829,1830,1831,1832,1833,1834,1835,1836,1837,1838,1839,1840,1841,1842,1843,1844,1845,1846,1847,1848,1849,1850,1851,1852,1853,1854,1855,1856,1857,1858,1859,1860,1861,1862,1863,1864,1865,1866,1867,1868,1869,1870,1871,1872,1873,1874,1875,1876,1877,1878,1879,1880,1881,1882,1883,1884,1885,1886,1887,1888,1889,1890,1891,1892,1893,1894,1895,1896,1897,1898,1899,1900,1901,1902,1903,1904,1905,1906,1907,1908,1909,1910,1911,1912,1913,1914,1915,1916,1917,1918,1919,1920,1921,1922,1923,1924,1925,1926,1927,1928,1929,1930,1931,1932,1933,1934,1935,1936,1937,1938,1939,1940,1941,1942,1943,1944,1945,1946,1947,1948,1949,1950,1951,1952,1953,1954,1955,1956,1957,1958,1959,1960,1961,1962,1963,1964,1965,1966,1967,1968,1969,1970,1971,1972,1973,1974,1975,1976,1977,1978,1979,1980,1981,1982,1983,1984,1985,1986,1987,1988,1989,1990,1991,1992,1993,1994,1995,1996,1997,1998,1999,2000,2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026,2027,2028,2029,2030,2031,2032,2033,2034,2035,2036,2037,2038,2039,2040,2041,2042,2043,2044,2045,2046,2047,2048,2049,2050,2051,2052,2053,2054,2055,2056,2057,2058,2059,2060,2061,2062,2063,2064,2065,2066,2067,2068,2069,2070,2071,2072,2073,2074,2075,2076,2077,2078,2079,2080,2081,2082,2083,2084,2085,2086,2087,2088,2089,2090,2091,2092,2093,2094,2095,2096,2097,2098,2099,2100,2101,2102,2103,2104,2105,2106,2107,2108,2109,2110,2111,2112,2113,2114,2115,2116,2117,2118,2119,2120,2121,2122,2123,2124,2125,2126,2127,2128,2129,2130,2131,2132,2133,2134,2135,2136,2137,2138,2139,2140,2141,2142,2143,2144,2145,2146,2147,2148,2149,2150,2151,2152,2153,2154,2155,2156,2157,2158,2159,2160,2161,2162,2163,2164,2165,2166,2167,2168,2169,2170,2171,2172,2173,2174,2175,2176,2177,2178,2179,2180,2181,2182,2183,2184,2185,2186,2187,2188,2189,2190,2191,2192,2193,2194,2195,2196,2197,2198,2199,2200,2201,2202,2203,2204,2205,2206,2207,2208,2209,2210,2211,2212,2213,2214,2215,2216,2217,2218,2219,2220,2221,2222,2223,2224,2225,2226,2227,2228,2229,2230,2231,2232,2233,2234,2235,2236,2237,2238,2239,2240,2241,2242,2243,2244,2245,2246,2247,2248,2249,2250,2251,2252,2253,2254,2255,2256,2257,2258,2259,2260,2261,2262,2263,2264,2265,2266,2267,2268,2269,2270,2271,2272,2273,2274,2275,2276,2277,2278,2279,2280,2281,2282,2283,2284,2285,2286,2287,2288,2289,2290,2291,2292,2293,2294,2295,2296,2297,2298,2299,2300,2301,2302,2303,2304,2305,2306,2307,2308,2309,2310,2311,2312,2313,2314,2315,2316,2317,2318,2319,2320,2321,2322,2323,2324,2325,2326,2327,2328,2329,2330,2331,2332,2333,2334,2335,2336,2337,2338,2339,2340,2341,2342,2343,2344,2345,2346,2347,2348,2349,2350,2351,2352,2353,2354,2355,2356,2357,2358,2359,2360,2361,2362,2363,2364,2365,2366,2367,2368,2369,2370,2371,2372,2373,2374,2375,2376,2377,2378,2379,2380,2381,2382,2383,2384,2385,2386,2387,2388,2389,2390,2391,2392,2393,2394,2395,2396,2397,2398,2399,2400,2401,2402,2403,2404,2405,2406,2407,2408,2409,2410,2411,2412,2413,2414,2415,2416,2417,2418,2419,2420,2421,2422,2423,2424,2425,2426,2427,2428,2429,2430,2431,2432,2433,2434,2435,2436,2437,2438,2439,2440,2441,2442,2443,2444,2445,2446,2447,2448,2449,2450,2451,2452,2453,2454,2455,2456,2457,2458,2459,2460,2461,2462,2463,2464,2465,2466,2467,2468,2469,2470,2471,2472,2473,2474,2475,2476,2477,2478,2479,2480,2481,2482,2483,2484,2485,2486,2487,2488,2489,2490,2491,2492,2493,2494,2495,2496,2497,2498,2499,2500,2501,2502,2503,2504,2505,2506,2507,2508,2509,2510,2511,2512,2513,2514,2515,2516,2517,2518,2519,2520,2521,2522,2523,2524,2525,2526,2527,2528,2529,2530,2531,2532,2533,2534,2535,2536,2537,2538,2539,2540,2541,2542,2543,2544,2545,2546,2547,2548,2549,2550,2551,2552,2553,2554,2555,2556,2557,2558,2559,2560,2561,2562,2563,2564,2565,2566,2567,2568,2569,2570,2571,2572,2573,2574,2575,2576,2577,2578,2579,2580,2581,2582,2583,2584,2585,2586,2587,2588,2589,2590,2591,2592,2593,2594,2595,2596,2597,2598,2599,2600,2601,2602,2603,2604,2605,2606,2607,2608,2609,2610,2611,2612,2613,2614,2615,2616,2617,2618,2619,2620,2621,2622,2623,2624,2625,2626,2627,2628,2629,2630,2631,2632,2633,2634,2635,2636,2637,2638,2639,2640,2641,2642,2643,2644,2645,2646,2647,2648,2649,2650,2651,2652,2653,2654,2655,2656,2657,2658,2659,2660,2661,2662,2663,2664,2665,2666,2667,2668,2669,2670,2671,2672,2673,2674,2675,2676,2677,2678,2679,2680,2681,2682,2683,2684,2685,2686,2687,2688,2689,2690,2691,2692,2693,2694,2695,2696,2697,2698,2699,2700,2701,2702,2703,2704,2705,2706,2707,2708,2709,2710,2711,2712,2713,2714,2715,2716,2717,2718,2719,2720,2721,2722,2723,2724,2725,2726,2727,2728,2729,2730,2731,2732,2733,2734,2735,2736,2737,2738,2739,2740,2741,2742,2743,2744,2745,2746,2747,2748,2749,2750,2751,2752,2753,2754,2755,2756,2757,2758,2759,2760,2761,2762,2763,2764,2765,2766,2767,2768,2769,2770,2771,2772,2773,2774,2775,2776,2777,2778,2779,2780,2781,2782,2783,2784,2785,2786,2787,2788,2789,2790,2791,2792,2793,2794,2795,2796,2797,2798,2799,2800,2801,2802,2803,2804,2805,2806,2807,2808,2809,2810,2811,2812,2813,2814,2815,2816,2817,2818,2819,2820,2821,2822,2823,2824,2825,2826,2827,2828,2829,2830,2831,2832,2833,2834,2835,2836,2837,2838,2839,2840,2841,2842,2843,2844,2845,2846,2847,2848,2849,2850,2851,2852,2853,2854,2855,2856,2857,2858,2859,2860,2861,2862,2863,2864,2865,2866,2867,2868,2869,2870,2871,2872,2873,2874,2875,2876,2877,2878,2879,2880,2881,2882,2883,2884,2885,2886,2887,2888,2889,2890,2891,2892,2893,2894,2895,2896,2897,2898,2899,2900,2901,2902,2903,2904,2905,2906,2907,2908,2909,2910,2911,2912,2913,2914,2915,2916,2917,2918,2919,2920,2921,2922,2923,2924,2925,2926,2927,2928,2929,2930,2931,2932,2933,2934,2935,2936,2937,2938,2939,2940,2941,2942,2943,2944,2945,2946,2947,2948,2949,2950,2951,2952,2953,2954,2955,2956,2957,2958,2959,2960,2961,2962,2963,2964,2965,2966,2967,2968,2969,2970,2971,2972,2973,2974,2975,2976,2977,2978,2979,2980,2981,2982,2983,2984,2985,2986,2987,2988,2989,2990,2991,2992,2993,2994,2995,2996,2997,2998,2999,3000,3001,3002,3003,3004,3005,3006,3007,3008,3009,3010,3011,3012,3013,3014,3015,3016,3017,3018,3019,3020,3021,3022,3023,3024,3025,3026,3027,3028,3029,3030,3031,3032,3033,3034,3035,3036,3037,3038,3039,3040,3041,3042,3043,3044,3045,3046,3047,3048,3049,3050,3051,3052,3053,3054,3055,3056,3057,3058,3059,3060,3061,3062,3063,3064,3065,3066,3067,3068,3069,3070,3071,3072,3073,3074,3075,3076,3077,3078,3079,3080,3081,3082,3083,3084,3085,3086,3087,3088,3089,3090,3091,3092,3093,3094,3095,3096,3097,3098,3099,3100,3101,3102,3103,3104,3105,3106,3107,3108,3109,3110,3111,3112,3113,3114,3115,3116,3117,3118,3119,3120,3121,3122,3123,3124,3125,3126,3127,3128,3129,3130,3131,3132,3133,3134,3135,3136,3137,3138,3139,3140,3141,3142,3143,3144,3145,3146,3147,3148,3149,3150,3151,3152,3153,3154,3155,3156,3157,3158,3159,3160,3161,3162,3163,3164,3165,3166,3167,3168,3169,3170,3171,3172,3173,3174,3175,3176,3177,3178,3179,3180,3181,3182,3183,3184,3185,3186,3187,3188,3189,3190,3191,3192,3193,3194,3195,3196,3197,3198,3199,3200,3201,3202,3203,3204,3205,3206,3207,3208,3209,3210,3211,3212,3213,3214,3215,3216,3217,3218,3219,3220,3221,3222,3223,3224,3225,3226,3227,3228,3229,3230,3231,3232,3233,3234,3235,3236,3237,3238,3239,3240,3241,3242,3243,3244,3245,3246,3247,3248,3249,3250,3251,3252,3253,3254,3255,3256,3257,3258,3259,3260,3261,3262,3263,3264,3265,3266,3267,3268,3269,3270,3271,3272,3273,3274,3275,3276,3277,3278,3279,3280,3281,3282,3283,3284,3285,3286,3287,3288,3289,3290,3291,3292,3293,3294,3295,3296,3297,3298,3299,3300,3301,3302,3303,3304,3305,3306,3307,3308,3309,3310,3311,3312,3313,3314,3315,3316,3317,3318,3319,3320,3321,3322,3323,3324,3325,3326,3327,3328,3329,3330,3331,3332,3333,3334,3335,3336,3337,3338,3339,3340,3341,3342,3343,3344,3345,3346,3347,3348,3349,3350,3351,3352,3353,3354,3355,3356,3357,3358,3359,3360,3361,3362,3363,3364,3365,3366,3367,3368,3369,3370,3371,3372,3373,3374,3375,3376,3377,3378,3379,3380,3381,3382,3383,3384,3385,3386,3387,3388,3389,3390,3391,3392,3393,3394,3395,3396,3397,3398,3399,3400,3401,3402,3403,3404,3405,3406,3407,3408,3409,3410,3411,3412,3413,3414,3415,3416,3417,3418,3419,3420,3421,3422,3423,3424,3425,3426,3427,3428,3429,3430,3431,3432,3433,3434,3435,3436,3437,3438,3439,3440,3441,3442,3443,3444,3445,3446,3447,3448,3449,3450,3451,3452,3453,3454,3455,3456,3457,3458,3459,3460,3461,3462,3463,3464,3465,3466,3467,3468,3469,3470,3471,3472,3473,3474,3475,3476,3477,3478,3479,3480,3481,3482,3483,3484,3485,3486,3487,3488,3489,3490,3491,3492,3493,3494,3495,3496,3497,3498,3499,3500,3501,3502,3503,3504,3505,3506,3507,3508,3509,3510,3511,3512,3513,3514,3515,3516,3517,3518,3519,3520,3521,3522,3523,3524,3525,3526,3527,3528,3529,3530,3531,3532,3533,3534,3535,3536,3537,3538,3539,3540,3541,3542,3543,3544,3545,3546,3547,3548,3549,3550,3551,3552,3553,3554,3555,3556,3557,3558,3559,3560,3561,3562,3563,3564,3565,3566,3567,3568,3569,3570,3571,3572,3573,3574,3575,3576,3577,3578,3579,3580,3581,3582,3583,3584,3585,3586,3587,3588,3589,3590,3591,3592,3593,3594,3595,3596,3597,3598,3599,3600,3601,3602,3603,3604,3605,3606,3607,3608,3609,3610,3611,3612,3613,3614,3615,3616,3617,3618,3619,3620,3621,3622,3623,3624,3625,3626,3627,3628,3629,3630,3631,3632,3633,3634,3635,3636,3637,3638,3639,3640,3641,3642,3643,3644,3645,3646,3647,3648,3649,3650,3651,3652,3653,3654,3655,3656,3657,3658,3659,3660,3661,3662,3663,3664,3665,3666,3667,3668,3669,3670,3671,3672,3673,3674,3675,3676,3677,3678,3679,3680,3681,3682,3683,3684,3685,3686,3687,3688,3689,3690,3691,3692,3693,3694,3695,3696,3697,3698,3699,3700,3701,3702,3703,3704,3705,3706,3707,3708,3709,3710,3711,3712,3713,3714,3715,3716,3717,3718,3719,3720,3721,3722,3723,3724,3725,3726,3727,3728,3729,3730,3731,3732,3733,3734,3735,3736,3737,3738,3739,3740,3741,3742,3743,3744,3745,3746,3747,3748,3749,3750,3751,3752,3753,3754,3755,3756,3757,3758,3759,3760,3761,3762,3763,3764,3765,3766,3767,3768,3769,3770,3771,3772,3773,3774,3775,3776,3777,3778,3779,3780,3781,3782,3783,3784,3785,3786,3787,3788,3789,3790,3791,3792,3793,3794,3795,3796,3797,3798,3799,3800,3801,3802,3803,3804,3805,3806,3807,3808,3809,3810,3811,3812,3813,3814,3815,3816,3817,3818,3819,3820,3821,3822,3823,3824,3825,3826,3827,3828,3829,3830,3831,3832,3833,3834,3835,3836,3837,3838,3839,3840,3841,3842,3843,3844,3845,3846,3847,3848,3849,3850,3851,3852,3853,3854,3855,3856,3857,3858,3859,3860,3861,3862,3863,3864,3865,3866,3867,3868,3869,3870,3871,3872,3873,3874,3875,3876,3877,3878,3879,3880,3881,3882,3883,3884,3885,3886,3887,3888,3889,3890,3891,3892,3893,3894,3895,3896,3897,3898,3899,3900,3901,3902,3903,3904,3905,3906,3907,3908,3909,3910,3911,3912,3913,3914,3915,3916,3917,3918,3919,3920,3921,3922,3923,3924,3925,3926,3927,3928,3929,3930,3931,3932,3933,3934,3935,3936,3937,3938,3939,3940,3941,3942,3943,3944,3945,3946,3947,3948,3949,3950,3951,3952,3953,3954,3955,3956,3957,3958,3959,3960,3961,3962,3963,3964,3965,3966,3967,3968,3969,3970,3971,3972,3973,3974,3975,3976,3977,3978,3979,3980,3981,3982,3983,3984,3985,3986,3987,3988,3989,3990,3991,3992,3993,3994,3995,3996,3997,3998,3999,4000,4001,4002,4003,4004,4005,4006,4007,4008,4009,4010,4011,4012,4013,4014,4015,4016,4017,4018,4019,4020,4021,4022,4023,4024,4025,4026,4027,4028,4029,4030,4031,4032,4033,4034,4035,4036,4037,4038,4039,4040,4041,4042,4043,4044,4045,4046,4047,4048,4049,4050,4051,4052,4053,4054,4055,4056,4057,4058,4059,4060,4061,4062,4063,4064,4065,4066,4067,4068,4069,4070,4071,4072,4073,4074,4075,4076,4077,4078,4079,4080,4081,4082,4083,4084,4085,4086,4087,4088,4089,4090,4091,4092,4093,4094,4095,4096,4097,4098,4099,4100,4101,4102,4103,4104,4105,4106,4107,4108,4109,4110,4111,4112,4113,4114,4115,4116,4117,4118,4119,4120,4121,4122,4123,4124,4125,4126,4127,4128,4129,4130,4131,4132,4133,4134,4135,4136,4137,4138,4139,4140,4141,4142,4143,4144,4145,4146,4147,4148,4149,4150,4151,4152,4153,4154,4155,4156,4157,4158,4159,4160,4161,4162,4163,4164,4165,4166,4167,4168,4169,4170,4171,4172,4173,4174,4175,4176,4177,4178,4179,4180,4181,4182,4183,4184,4185,4186,4187,4188,4189,4190,4191,4192,4193,4194,4195,4196,4197,4198,4199,4200,4201,4202,4203,4204,4205,4206,4207,4208,4209,4210,4211,4212,4213,4214,4215,4216,4217,4218,4219,4220,4221,4222,4223,4224,4225,4226,4227,4228,4229,4230,4231,4232,4233,4234,4235,4236,4237,4238,4239,4240,4241,4242,4243,4244,4245,4246,4247,4248,4249,4250,4251,4252,4253,4254,4255,4256,4257,4258,4259,4260,4261,4262,4263,4264,4265,4266,4267,4268,4269,4270,4271,4272,4273,4274,4275,4276,4277,4278,4279,4280,4281,4282,4283,4284,4285,4286,4287,4288,4289,4290,4291,4292,4293,4294,4295,4296,4297,4298,4299,4300,4301,4302,4303,4304,4305,4306,4307,4308,4309,4310,4311,4312,4313,4314,4315,4316,4317,4318,4319,4320,4321,4322,4323,4324,4325,4326,4327,4328,4329,4330,4331,4332,4333,4334,4335,4336,4337,4338,4339,4340,4341,4342,4343,4344,4345,4346,4347,4348,4349,4350,4351,4352,4353,4354,4355,4356,4357,4358,4359,4360,4361,4362,4363,4364,4365,4366,4367,4368,4369,4370,4371,4372,4373,4374,4375,4376,4377,4378,4379,4380,4381,4382,4383,4384,4385,4386,4387,4388,4389,4390,4391,4392,4393,4394,4395,4396,4397,4398,4399,4400,4401,4402,4403,4404,4405,4406,4407,4408,4409,4410,4411,4412,4413,4414,4415,4416,4417,4418,4419,4420,4421,4422,4423,4424,4425,4426,4427,4428,4429,4430,4431,4432,4433,4434,4435,4436,4437,4438,4439,4440,4441,4442,4443,4444,4445,4446,4447,4448,4449,4450,4451,4452,4453,4454,4455,4456,4457,4458,4459,4460,4461,4462,4463,4464,4465,4466,4467,4468,4469,4470,4471,4472,4473,4474,4475,4476,4477,4478,4479,4480,4481,4482,4483,4484,4485,4486,4487,4488,4489,4490,4491,4492,4493,4494,4495,4496,4497,4498,4499,4500,4501,4502,4503,4504,4505,4506,4507,4508,4509,4510,4511,4512,4513,4514,4515,4516,4517,4518,4519,4520,4521,4522,4523,4524,4525,4526,4527,4528,4529,4530,4531,4532,4533,4534,4535,4536,4537,4538,4539,4540,4541,4542,4543,4544,4545,4546,4547,4548,4549,4550,4551,4552,4553,4554,4555,4556,4557,4558,4559,4560,4561,4562,4563,4564,4565,4566,4567,4568,4569,4570,4571,4572,4573,4574,4575,4576,4577,4578,4579,4580,4581,4582,4583,4584,4585,4586,4587,4588,4589,4590,4591,4592,4593,4594,4595,4596,4597,4598,4599,4600,4601,4602,4603,4604,4605,4606,4607,4608,4609,4610,4611,4612,4613,4614,4615,4616,4617,4618,4619,4620,4621,4622,4623,4624,4625,4626,4627,4628,4629,4630,4631,4632,4633,4634,4635,4636,4637,4638,4639,4640,4641,4642,4643,4644,4645,4646,4647,4648,4649,4650,4651,4652,4653,4654,4655,4656,4657,4658,4659,4660,4661,4662,4663,4664,4665,4666,4667,4668,4669,4670,4671,4672,4673,4674,4675,4676,4677,4678,4679,4680,4681,4682,4683,4684,4685,4686,4687,4688,4689,4690,4691,4692,4693,4694,4695,4696,4697,4698,4699,4700,4701,4702,4703,4704,4705,4706,4707,4708,4709,4710,4711,4712,4713,4714,4715,4716,4717,4718,4719,4720,4721,4722,4723,4724,4725,4726,4727,4728,4729,4730,4731,4732,4733,4734,4735,4736,4737,4738,4739,4740,4741,4742,4743,4744,4745,4746,4747,4748,4749,4750,4751,4752,4753,4754,4755,4756,4757,4758,4759,4760,4761,4762,4763,4764,4765,4766,4767,4768,4769,4770,4771,4772,4773,4774,4775,4776,4777,4778,4779,4780,4781,4782,4783,4784,4785,4786,4787,4788,4789,4790,4791,4792,4793,4794,4795,4796,4797,4798,4799,4800,4801,4802,4803,4804,4805,4806,4807,4808,4809,4810,4811,4812,4813,4814,4815,4816,4817,4818,4819,4820,4821,4822,4823,4824,4825,4826,4827,4828,4829,4830,4831,4832,4833,4834,4835,4836,4837,4838,4839,4840,4841,4842,4843,4844,4845,4846,4847,4848,4849,4850,4851,4852,4853,4854,4855,4856,4857,4858,4859,4860,4861,4862,4863,4864,4865,4866,4867,4868,4869,4870,4871,4872,4873,4874,4875,4876,4877,4878,4879,4880,4881,4882,4883,4884,4885,4886,4887,4888,4889,4890,4891,4892,4893,4894,4895,4896,4897,4898,4899,4900,4901,4902,4903,4904,4905,4906,4907,4908,4909,4910,4911,4912,4913,4914,4915,4916,4917,4918,4919,4920,4921,4922,4923,4924,4925,4926,4927,4928,4929,4930,4931,4932,4933,4934,4935,4936,4937,4938,4939,4940,4941,4942,4943,4944,4945,4946,4947,4948,4949,4950,4951,4952,4953,4954,4955,4956,4957,4958,4959,4960,4961,4962,4963,4964,4965,4966,4967,4968,4969,4970,4971,4972,4973,4974,4975,4976,4977,4978,4979,4980,4981,4982,4983,4984,4985,4986,4987,4988,4989,4990,4991,4992,4993,4994,4995,4996,4997,4998,4999,5000,5001,5002,5003,5004,5005,5006,5007,5008,5009,5010,5011,5012,5013,5014,5015,5016,5017,5018,5019,5020,5021,5022,5023,5024,5025,5026,5027,5028,5029,5030,5031,5032,5033,5034,5035,5036,5037,5038,5039,5040,5041,5042,5043,5044,5045,5046,5047,5048,5049,5050,5051,5052,5053,5054,5055,5056,5057,5058,5059,5060,5061,5062,5063,5064,5065,5066,5067,5068,5069,5070,5071,5072,5073,5074,5075,5076,5077,5078,5079,5080,5081,5082,5083,5084,5085,5086,5087,5088,5089,5090,5091,5092,5093,5094,5095,5096,5097,5098,5099,5100,5101,5102,5103,5104,5105,5106,5107,5108,5109,5110,5111,5112,5113,5114,5115,5116,5117,5118,5119,5120,5121,5122,5123,5124,5125,5126,5127,5128,5129,5130,5131,5132,5133,5134,5135,5136,5137,5138,5139,5140,5141,5142,5143,5144,5145,5146,5147,5148,5149,5150,5151,5152,5153,5154,5155,5156,5157,5158,5159,5160,5161,5162,5163,5164,5165,5166,5167,5168,5169,5170,5171,5172,5173,5174,5175,5176,5177,5178,5179,5180,5181,5182,5183,5184,5185,5186,5187,5188,5189,5315,5316,5317,5727,5728,6053,6054,6055,6056,6057,6058,6059,6060,6061,6062,6063,6082,6123,6124,6125,6126,6341,6342,6343,6344,6345,6346,6347,6348,6631,6632,7308,7418,7571,7572,7573,7574,7575,7576,7577,7578,7579,7580,7581,7582,7583,7584,7585,7586,7587,7588,7589,7590,7591,7592,7593,7594,7595,7596,7597,7598,7599,7600,7601,7602,7603,7604,7605,7606,7607,7608,7609,7610,7611,7612,7613,7614,7615,7616,7617,7618,7619,7620,7621,7622,7623,7624,7625,7626,7627,7628,7629,7630,7631,7632,7633,7634,7635,7636,7637,7638,7639,7640,7641,7642,7643,7644,7645,7646,7647,7648,7649,7650,7651,7652,7653,7654,7655,7656,7657,7658,7659,7660,7661,7662,7663,7664,7665,7666,7667,7668,7669,7670,7671,7672,7673,7674,7675,7676,7677,7678,7679,7680,7681,7682,7683,7684,7685,7686,7687,7688,7689,7690,7691,7692,7693,7694,7695,7696,7697,7698,7699,7700,7701,7702,7703,7704,7705,7706,7707,7708,7709,7710,7711,7712,7713,7714,7715,7716,7717,7718,7719,7720,7721,7722,7723,7724,7725,7726,7727,7728,7729,7730,7731,7732,7733,7734,7735,7736,7737,7738,7739,7740,7741,7742,7743,7744,7745,7746,7747,7748,7749,7750,7751,7752,7753,7754,7755,7756,7757,7758,7759,7760,7761,7762,7763,7764,7765,7766,7767,7768,7769,7770,7771,7772,7773,7774,7775,7776,7777,7778,7779,7780,7781,7782,7783,7784,7785,7786,7787,7788,7789,7790,7791,7792,7793,7794,7795,7796,7797,7798,7799,7800,7801,7802,7803,7804,7805,7806,7807,7808,7809,7810,7811,7812,7813,7814,7815,7816,7817,7818,7819,7820,7821,7822,7823,7824,7825,7826,7827,7828,7829,7830,7831,7832,7833,7834,7835,7836,7837,7838,7839,7840,7841,7842,7843,7844,7845,7846,7847,7848,7849,7850,7851,7852,7853,7854,7855,7856,7857,7858,7859,7860,7861,7862,7863,7864,7865,7866,7867,7868,7869,7870,7871,7872,7873,7874,7875,8124,8318,8642]},{"id":"c041","kind":"perfume","titles":{"id":"Semprotan rambut","en":"Hair mist","ms":"Semburan rambut","fr":"Brume capillaire","es":"Bruma capilar"},"keys":[6074,6269,8319]},{"id":"c042","kind":"perfume","titles":{"id":"Parfum Timur Tengah","en":"Middle Eastern fragrance","ms":"Wangian Timur Tengah","fr":"Parfum du Moyen-Orient","es":"Perfume de Oriente Medio"},"keys":[7429,7431,7433,7975,7977,7979,7981,7986,7988,7989,8180,8213,8748,8761,8763,8764,8765,8766,8767,8959,9162,9169]},{"id":"c043","kind":"perfume","titles":{"id":"Parfum lokal","en":"Local fragrance","ms":"Wangian tempatan","fr":"Parfum de la catégorie locale","es":"Perfume de categoría local"},"keys":[7434,7435,7436,7437,7438,7439,7454,7455,7456,7457,7458,7459,7460,7461,7471,7526,7538,7559,7560,7561,7965,7966,7967,7969,7970,7971,7972,7973,7974,8075,8076,8077,8078,8095,8114,8118,8119,8133,8134,8135,8136,8137,8138,8139,8140,8181,8182,8230,8258,8293,8309,8339,8344,8955,8971,8972,8973,8974,8975,8976,8977,8991,9044,9123]},{"id":"c044","kind":"perfume","titles":{"id":"Parfum desainer","en":"Designer fragrance","ms":"Wangian pereka","fr":"Parfum de créateur","es":"Perfume de diseñador"},"keys":[7440,7441,7442,7443,7444,7445,7446,7447,7448,7449,7450,7451,7452,7453,7463,7464,7465,7473,7475,7476,7477,7487,7489,7496,7505,7506,7507,7508,7509,7510,7512,7513,7516,7518,7519,7520,7521,7522,7523,7525,7530,7534,7535,7536,7562,7876,7877,7879,7880,7881,7882,7883,7884,7885,7886,7887,7888,7889,7890,7891,7892,7893,7894,7897,7908,7910,7921,7997,8010,8015,8016,8017,8018,8021,8022,8023,8024,8025,8026,8027,8028,8030,8032,8034,8035,8036,8037,8038,8039,8041,8045,8048,8049,8051,8052,8053,8054,8055,8056,8057,8058,8060,8061,8063,8066,8069,8082,8085,8088,8089,8113,8141,8143,8144,8145,8147,8149,8226,8254,8255,8256,8294,8295,8298,8299,8311,8312,8317,8324,8345,8350,8353,8354,8749,8750,8751,8755,8757,8758,8759,8760,8762,8769,8840,8843,8844,8845,8846,8847,8848,8849,8850,8908,8929,8930,8932,8933,8934,8935,8936,8937,8939,8940,8941,8942,8946,8948,8949,8950,8956,8985,8989,8992,8993,9020,9021,9022,9026,9028,9032,9033,9051,9052,9053,9054,9055,9057,9058,9059,9060,9061,9062,9070,9071,9072,9074,9075,9076,9077,9082,9083,9085,9087,9088,9124,9125,9126,9128,9131,9132,9133,9134,9135,9137,9138,9139,9140,9141,9142,9146,9147]},{"id":"c045","kind":"perfume","titles":{"id":"Parfum niche","en":"Niche fragrance","ms":"Wangian khusus","fr":"Parfum de niche","es":"Perfume de nicho"},"keys":[7541,7542,7543,7544,7545,7546,7547,7548,7549,7550,7551,7552,7553,7554,7555,7556,7558,7898,7899,7901,7902,8231,8232,8233,8234,8236,8237,8238,8239,8240,8241,8242,8243,8244,8245,8246,8247,8248,8249,8250,8251,8252,8308,8328,8331,8867,8869,8871,8872,8875,8876,8877,8879,8880,8882,8883,8884,8885,8886,8888,8889,8891,8892,9005,9009,9010,9011,9012,9013,9014,9015,9016,9017,9018,9019,9023,9027,9029,9030,9031,9095,9096,9097,9098,9100,9103,9104,9105,9107,9108,9109,9110,9111,9114,9116,9117,9118,9119,9120,9121]},{"id":"c046","kind":"perfume","titles":{"id":"Parfum mewah","en":"Luxury fragrance","ms":"Wangian mewah","fr":"Parfum de luxe","es":"Perfume de lujo"},"keys":[8159,8160,8161,8162,8163,8164,8165]},{"id":"c047","kind":"perfume","titles":{"id":"Parfum","en":"Fragrance","ms":"Wangian","fr":"Parfum","es":"Perfume"},"keys":[8200]},{"id":"c048","kind":"perfume","titles":{"id":"Parfum Miniso","en":"Miniso fragrance","ms":"Wangian Miniso","fr":"Parfum Miniso","es":"Perfume Miniso"},"keys":[8285,8286,8287,8288,8289,8290,8291]},{"id":"c049","kind":"perfume","titles":{"id":"Paket gabungan","en":"Bundle","ms":"Pakej gabungan","fr":"Lot","es":"Lote"},"keys":[8768]}];

const compactHosts={"lab":["katalog-pijarlab-data.json","katalog-rantalab-2-data.json","katalog-arunalab-2-data.json","katalog-bayulab-2-data.json","katalog-bayulab-data.json","katalog-arunalab-data.json"],"perfume":["katalog-rantalab-data.json","katalog-pijarlab-2-data.json","katalog-ombaklab-2-data.json","katalog-ombaklab-data.json","katalog-bumilab-data.json","katalog-embunlab-data.json","katalog-ularlab-2-data.json"]};
const compactWords={
  hub:['Katalog produk','Product catalogue','Katalog produk','Catalogue des produits','Catálogo de productos'],
  home:['Beranda','Home','Utama','Accueil','Inicio'],
  lab:['Laboratorium','Laboratory','Makmal','Laboratoire','Laboratorio'],
  perfume:['Parfum','Fragrances','Minyak wangi','Parfums','Perfumes'],
  choose:['Pilih jenis produk untuk melihat daftar barang dan rinciannya.','Choose a product category to see the articles and their details.','Pilih jenis produk untuk melihat senarai barangan dan butirannya.','Choisissez une catégorie pour consulter les articles et leurs fiches.','Elige una categoría para consultar los artículos y sus fichas.'],
  page:['Halaman','Page','Halaman','Page','Página'],
  ref:['Referensi','Reference','Rujukan','Référence','Referencia'],
  bottle:['Volume botol asal','Source bottle volume','Isi padu botol asal','Volume du flacon d’origine','Volumen del frasco original'],
  ask:['Minta penawaran','Request a quotation','Minta sebut harga','Demander un devis','Solicitar presupuesto'],
  awaiting:['Gambar produk menunggu publikasi.','The product image is awaiting publication.','Gambar produk menunggu penerbitan.','La photo du produit est en attente de publication.','La foto del producto está pendiente de publicación.'],
  check:['Identitas atau kecocokan gambar produk masih memerlukan pemeriksaan.','The identity or suitability of the product image still requires verification.','Identiti atau kesesuaian gambar produk masih memerlukan semakan.','L’identité du produit ou sa correspondance avec la photo reste à vérifier.','Aún se debe verificar la identidad del producto o su correspondencia con la foto.'],
  label:['Label pada gambar memerlukan koreksi.','The label in the image requires correction.','Label pada gambar memerlukan pembetulan.','L’étiquette visible sur la photo doit être corrigée.','La etiqueta que aparece en la foto requiere una corrección.']
};
const compactLabels=['Bahasa Indonesia','English','Bahasa Melayu','Français','Español'];
const compactLex=(name,lang)=>compactWords[name][languages.indexOf(lang)];
const compactLink=(label,href,extra='')=>'<a href="'+escapeMarkup(href)+'"'+extra+'>'+escapeMarkup(label)+'</a>';
function compactHref(field,value,lang='id'){
  return './sitemap.html?'+field+'='+encodeURIComponent(value)+(lang==='id'?'':'&lang='+lang);
}
function compactSelection(field,value,lang){
  return '<nav aria-label="'+escapeMarkup(compactLex('hub',lang))+'">'+languages.map((l,i)=>compactLink(compactLabels[i],compactHref(field,value,l),' lang="'+l+'" hreflang="'+l+'"'+(l===lang?' aria-current="true"':''))).join(' · ')+'</nav>';
}
function compactSliceCode(group,n){return group.id+'-'+String(n).padStart(3,'0')}
function compactLocale(r,l){
  const lib=globalThis.DiracProductLocales;
  return r.kind==='lab'?lib.lab(r.name,r.source_name,r.visual,r.reference,r.category,r.key,l):lib.perfume(r.name,r.format,r.volume,r.concentration,r.segment,r.key,l,r.visual,r.status,r.visual_type);
}
function compactImage(name){
  if(!name)return '';
  if(/^[a-zA-Z0-9._-]+\.webp$/.test(name))return './'+name;
  if(/^https:\/\/(?:gtkeamanan-sketch|gtlivechat-cpu)\.github\.io\/[a-z0-9]+\/[a-zA-Z0-9._-]+\.webp$/.test(name))return name;
  throw Error('Invalid catalog image');
}
function compactArticle(kind,l,route,body,title,summary,keywords){
  return '<article class="product-copy" id="catalog-workbook-view" translate="no" data-dirac-no-translate data-title="'+escapeMarkup(title)+'" data-summary="'+escapeMarkup(summary)+'" data-keywords="'+escapeMarkup(keywords)+'" lang="'+l+'" data-compact-route="'+escapeMarkup(route)+'" itemscope itemtype="https://schema.org/'+kind+'">'+body+'</article>';
}
function compactProductView(r,l){
  const c=compactLocale(r,l),id=Number(r.key.slice(1)),g=compactTopics.find(t=>t.kind===r.kind&&t.keys.includes(id));
  if(!g)throw Error('Missing topic');
  const page=Math.floor(g.keys.indexOf(id)/100)+1, target=compactSliceCode(g,page);
  const title=c.name+' · '+String(r.reference||r.key)+' · '+compactLex(r.kind,l);
  const summary=c.summary+' · '+r.key.toUpperCase(), keywords=c.keywords, image=compactImage(r.image), local=compactImage(r.image_local);
  let note='';
  if(r.status==='Menunggu gambar')note=compactLex('awaiting',l);
  else if(r.status==='Gambar perlu koreksi label')note=compactLex('label',l);
  else if(!image && r.kind==='perfume')note=compactLex('check',l);
  const attrs=c.facts.slice();
  if(r.reference && !attrs.some(([,v])=>v===r.reference))attrs.push([compactLex('ref',l),r.reference,'']);
  if(r.bottle_volume)attrs.push([compactLex('bottle',l),r.bottle_volume,'']);
  const facts='<dl>'+attrs.map(([label,value,kind])=>'<div><dt>'+escapeMarkup(label)+'</dt><dd'+(['sku','category'].includes(kind)?' itemprop="'+kind+'"':'')+'>'+escapeMarkup(value)+'</dd></div>').join('')+'</dl>';
  const photo=image?'<img itemprop="image" width="640" height="360" loading="lazy" decoding="async" src="'+escapeMarkup(image)+'" '+(local&&local!==image?'data-local="'+escapeMarkup(local)+'" ':'')+'alt="'+escapeMarkup(c.alt||c.name)+'">':'';
  const nav='<nav>'+compactLink(compactLex('hub',l),compactHref('daftar','produk',l))+' / '+compactLink(g.titles[l],compactHref('daftar',target,l))+'</nav>';
  const body=compactSelection('item',r.key,l)+nav+'<h1 itemprop="name">'+escapeMarkup(c.name)+'</h1>'+photo+(note?'<p class="photo-note">'+escapeMarkup(note)+'</p>':'')+facts+
    '<div itemprop="description">'+c.description.map(p=>'<p>'+escapeMarkup(p)+'</p>').join('')+'</div><nav>'+compactLink(compactLex('ask',l),'./kontak.html'+(l==='id'?'':'?lang='+l))+'</nav>';
  return {field:'item',value:r.key,title,summary,keywords,image,alt:c.alt||c.name,html:compactArticle('Product',l,r.key,body,title,summary,keywords)};
}
function compactHubView(l){
  const title=compactLex('hub',l),summary=compactLex('choose',l);
  const section=kind=>'<section><h2>'+escapeMarkup(compactLex(kind,l))+'</h2><ul>'+compactTopics.filter(c=>c.kind===kind).map(c=>'<li>'+compactLink(c.titles[l],compactHref('daftar',compactSliceCode(c,1),l))+' ('+c.keys.length+')</li>').join('')+'</ul></section>';
  return {field:'daftar',value:'produk',title:title+' · PT DINCORP INOVASI ASIA',summary,keywords:[compactLex('lab',l),compactLex('perfume',l),title].join(', '),image:'',alt:'',html:compactArticle('CollectionPage',l,'produk',compactSelection('daftar','produk',l)+'<nav>'+compactLink(compactLex('home',l),'./index.html'+(l==='id'?'':'?lang='+l))+'</nav><h1 itemprop="name">'+escapeMarkup(title)+'</h1><p>'+escapeMarkup(summary)+'</p>'+section('lab')+section('perfume'),title+' · PT DINCORP INOVASI ASIA',summary,[compactLex('lab',l),compactLex('perfume',l),title].join(', '))};
}
async function compactTopicView(g,n,l,load){
  const count=Math.ceil(g.keys.length/100),id=compactSliceCode(g,n);
  const keys=g.keys.slice((n-1)*100,n*100).map(x=>(g.kind==='lab'?'l':'p')+x),rows=await load(keys);
  const list=rows.map(r=>[r.key,compactLocale(r,l).name]);
  const slice=compactLex('page',l)+' '+n+'/'+count,tag=g.titles[l],type=compactLex(g.kind,l);
  const title=tag+' · '+type+' · '+slice,summary=tag+' · '+type+'. '+slice+'. '+list.slice(0,3).map(r=>r[1]).join(' · ');
  const nav=Array.from({length:count},(_,i)=>n===i+1?'<b aria-current="page">'+n+'</b>':compactLink(i+1,compactHref('daftar',compactSliceCode(g,i+1),l))).join(' ');
  const body=compactSelection('daftar',id,l)+'<nav>'+compactLink(compactLex('hub',l),compactHref('daftar','produk',l))+' / '+escapeMarkup(type)+'</nav><h1 itemprop="name">'+escapeMarkup(tag)+'</h1><p>'+escapeMarkup(slice)+'</p><ul>'+list.map(([k,t])=>'<li>'+compactLink(t,compactHref('item',k,l))+'</li>').join('')+'</ul>'+(count>1?'<nav aria-label="'+escapeMarkup(compactLex('page',l))+'">'+nav+'</nav>':'');
  return {field:'daftar',value:id,title,summary,keywords:[tag,type,compactLex('hub',l)].join(', '),image:'',alt:'',html:compactArticle('CollectionPage',l,id,body,title,summary,[tag,type,compactLex('hub',l)].join(', '))};
}

const compactVerified = new Map();
async function compactHost(env,origin,kind,index) {
  const name=compactHosts[kind]?.[index];
  if(!name)throw Error('Invalid catalogue group');
  let pending=compactVerified.get(name);
  if(!pending){
    pending=(async()=>{
      const raw=await verifiedResource(env,origin,name);
      const data=raw.catalogImport;
      if(!data || !Array.isArray(data.records) || data.records.length<1 || data.records.length>1500)throw Error('Invalid catalogue rows');
      verifiedPackages.delete(name);
      return data;
    })();
    compactVerified.set(name,pending);
    if(compactVerified.size>4)compactVerified.delete(compactVerified.keys().next().value);
  }
  try{return await pending}
  catch(e){if(compactVerified.get(name)===pending)compactVerified.delete(name);throw e}
}
function compactKeyInfo(key){
  const m=/^([lp])([1-9]\d{0,4})$/.exec(key);
  if(!m)return;
  const n=Number(m[2]), lab=m[1]==='l';
  if(n>(lab?8831:9228))return;
  return {kind:lab?'lab':'perfume',index:Math.floor((n-1)/1500),at:(n-1)%1500};
}
async function compactRows(env,origin,keys) {
  const selected=new Map();
  for(const key of keys){
    const info=compactKeyInfo(key);
    if(!info)throw Error('Invalid catalogue key');
    const name=compactHosts[info.kind][info.index];
    if(!selected.has(name))selected.set(name,await compactHost(env,origin,info.kind,info.index));
  }
  return keys.map(key=>{
    const info=compactKeyInfo(key), row=selected.get(compactHosts[info.kind][info.index]).records[info.at];
    if(row?.key!==key || row.kind!==info.kind || typeof row.name!=='string')throw Error('Catalogue identity mismatch');
    return row;
  });
}
function compactAddress(url,field,value,lang){
  const next=new URL('/sitemap.html',url.origin);
  next.searchParams.set(field,value);
  if(lang!=='id')next.searchParams.set('lang',lang);
  return next;
}
function compactError(status){
  return new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'}});
}
function compactLanguage(url){
  const values=url.searchParams.getAll('lang');
  return !values.length ? 'id' : values.length===1 && languages.includes(values[0]) ? values[0] : '';
}
function compactTopicCode(value) {
  const m=/^(c\d{3})-([0-9]{3})$/.exec(value);
  if(!m)return;
  const g=compactTopics.find(t=>t.id===m[1]),n=Number(m[2]);
  if(g && n>=1 && n<=Math.ceil(g.keys.length/100))return [g,n];
}
async function workbookReplacement(env,url,lookup){
  if(!lookup)return;
  const [kind,code,lang]=lookup,data=await compactHost(env,url.origin,kind,0),map=data.aliases;
  if(!map || !Object.hasOwn(map,code))return;
  const key=map[code],info=typeof key==='string'&&compactKeyInfo(key);
  if(!info || info.kind!==kind)throw Error('Invalid workbook alias');
  return Response.redirect(compactAddress(url,'item',key,lang).href,301);
}
async function compactShell(env,url,request){
  const target=new URL('/sitemap.html',url.origin),hdrs=new Headers(request.headers);
  for(const k of ['Range','If-Range','If-None-Match','If-Modified-Since'])hdrs.delete(k);
  let out=await env.ASSETS.fetch(new Request(target,{method:'GET',headers:hdrs,redirect:'manual'}));
  const where=out.headers.get('Location');
  if ([301,302,307,308].includes(out.status) && where){
    const next=new URL(where,target);
    if(next.origin===url.origin && next.pathname==='/sitemap' && !next.search && !next.hash){
      await out.body?.cancel();
      out=await env.ASSETS.fetch(new Request(next,{method:'GET',headers:hdrs,redirect:'manual'}));
    }
  }
  return out;
}
function compactHead(source,view,l,url) {
  const canonical=compactAddress(url,view.field,view.value,l).href;
  const photo=view.image?new URL(view.image,canonical).href:'';
  const ogLang={id:'id_ID',en:'en_US',ms:'ms_MY',fr:'fr_FR',es:'es_ES'}[l];
  const metadata={
    description:view.summary,keywords:view.keywords,'og:title':view.title,'og:description':view.summary,'og:url':canonical,
    'og:type':view.field==='item'?'product':'website','og:locale':ogLang,'twitter:title':view.title,'twitter:description':view.summary,
    'og:image':photo,'twitter:image':photo,'og:image:alt':view.alt||'','twitter:image:alt':view.alt||'',
    'og:image:width':'','og:image:height':'','twitter:card':photo?'summary_large_image':'summary'
  };
  const canonicalTags='<link rel="canonical" href="'+escapeMarkup(canonical)+'">'+[...languages,'x-default'].map(lang=>'<link rel="alternate" hreflang="'+lang+'" href="'+escapeMarkup(compactAddress(url,view.field,view.value,lang==='x-default'?'id':lang).href)+'">').join('');
  const head=source.replace(/<!--[\s\S]*?-->|<(script|style|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<title>[^<]*<\/title>|<(?:link|meta)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi,tag=>{
    if(/^<title>/i.test(tag))return '<title>'+escapeMarkup(view.title)+'</title>';
    if(/^<script\b[^>]*\btype="application\/ld\+json"/i.test(tag))return tag.replace('type="application/ld+json"','type="application/json"');
    if(/^<link\b/i.test(tag) && (/\brel="canonical"/i.test(tag) || /\brel="alternate"/i.test(tag)&&/\bhreflang=/i.test(tag)))return '';
    if(!/^<meta\b/i.test(tag))return tag;
    const match=/\s(?:property|name)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(tag);
    const key=match&&(match[1]||match[2]||match[3]);
    if(!key || !Object.hasOwn(metadata,key))return tag;
    if(!metadata[key])return '';
    return tag.replace(/\scontent=(?:"[^"]*"|'[^']*'|[^\s>]+)/i,()=>' content="'+escapeMarkup(metadata[key])+'"');
  });
  return head.replace(/<html\b([^>]*?)\blang=(?:"[^"]*"|'[^']*'|[^\s>]+)/i,'<html$1lang="'+l+'"')+canonicalTags;
}
const compactDirectoryBlocks={"42363":["GQ3Qs1KXW20zH5TmYW0vQVVqLSk9FqwWs6A7+lRWf905eBuB/ZRWdkgf+brC+t4zYGP8RdzVKJMJabaN3NdebA==","<section class=\"section\" id=\"produk-katalog-tambahan\"><details class=\"card\" id=\"produk-lab-tambahan\"></details><details class=\"card\" id=\"produk-parfum-tambahan\"></details></section>"],"103967":["hTZMBdSeZdWFtremYVzG8R9T61EcFEa47pgeTsRf+5d0EYN+GgPpz8zwfCDU0mVOYyU0QWkxfnAOAGOCEr04jQ==","<section></section>"],"110736":["bHErFrSvIz8wnmtEVv7FLCWhxfTlQxoaHbi0aSg47QykIGsdAeD6kP3/dhZ4XULHJ9qoDw+trdeUfa0PC+HLAg==","<section class=\"section shell public-index-links\" id=\"quran-sunnah-index\"></section>"],"196971":["ZxUaEMY85+NmiWqqQrseA6JO/4QK58OnYb41uVCwKB3bc+kxFB4OKwX0o/5lak6nVxuW5xQexNJfn26hhufOpA==","<section class=\"shell dirac-inline-archive\" id=\"dirac-referensi-lengkap\"><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-set-parfum-komponen-berbeda\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menyambungkan-permintaan-website-dengan-pelayanan-di-luar-layar\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menulis-cakupan-daerah-tanpa-mengesankan-adanya-kantor-cabang\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-kartu-perbandingan-kondisi-penawaran\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-produk-muncul-di-beberapa-koleksi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-mencatat-perpindahan-parfum-antarrak-tanpa-menambah-stok\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-memilih-peserta-penilaian-nama-berdasarkan-tugasnya\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-mengadakan-sesi-penamaan-tanpa-langsung-memilih-pemenang\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menandai-pertanyaan-yang-sudah-terjawab-dalam-percakapan-panjang\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-meminta-konfirmasi-ejaan-melalui-pembacaan-ulang-yang-terarah\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-mengonfirmasi-waktu-pertemuan-ketika-peserta-berada-di-zona-berbeda\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-membaca-kartu-saat-konsultasi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menjawab-pertanyaan-harga-sebelum-kebutuhan-cukup-jelas\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-memisahkan-stok-tersedia-dari-parfum-yang-sudah-dipesan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-mengubah-pesan-suara-menjadi-catatan-tindakan-yang-dapat-diperiksa\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-menilai-nama-tanpa-dipengaruhi-urutan-presentasi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-merekonsiliasi-dua-kode-stok-untuk-parfum-yang-sama\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-mengoreksi-salah-ukuran-parfum-pada-catatan-penerimaan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-membedakan-harga-paket-dan-perkiraan-biaya-awal\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-memilih-bentuk-nama-untuk-judul-presentasi-internal\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menangani-logo-mitra-yang-belum-mendapat-persetujuan-tampil\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-mencatat-persetujuan-yang-masih-mempunyai-syarat\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-parfum-mencoba-parfum-dengan-kertas-uji-secara-tertib\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-anggaran-satu-atau-dua-botol\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menggunakan-daftar-silang-untuk-dua-pesanan-yang-hampir-sama\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-membuat-contoh-lipatan-sebelum-menyusun-seluruh-bahan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-menulis-alasan-ketika-kandidat-nama-ditunda\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-kemasan-tertutup-foto-rincian\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-kotak-kosong-pada-display\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-memilih-rincian-yang-boleh-disimpan-dalam-panel-buka-tutup\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-deskripsi-notes-bukan-komposisi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menghitung-isi-paket-yang-mempunyai-beberapa-jenis-komponen\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menentukan-masa-berlaku-daftar-harga-unduhan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menangani-lampiran-yang-datang-dalam-beberapa-kiriman-terpisah\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-gambar-rekaan-kemasan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-pergantian-tampilan-kotak\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-memisahkan-pemberi-bahan-dan-pemberi-persetujuan-halaman\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-tester-tidak-tersedia\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menerima-bahan-website-dari-lembar-kerja-yang-tidak-seragam\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-gambar-kosong-katalog-parfum\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-membuat-kartu-penerimaan-untuk-bahan-fisik-milik-pelanggan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-miniatur-dan-vial\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-kartu-rak-tergeser\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-mencatat-satuan-botol-dan-karton-pada-stok-reseller-parfum\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-ukuran-botol-dalam-foto-kelompok\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-mencatat-pertanyaan-terbuka-sebelum-halaman-disetujui\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-label-terpotong-kartu-parfum\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-membatasi-perubahan-isi-menjelang-peluncuran-website\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-alternatif-bukan-sama-persis\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-membatasi-daftar-rekomendasi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menampilkan-layanan-musiman-tanpa-membuat-janji-sepanjang-tahun\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menyusun-indeks-isi-untuk-kotak-arsip-yang-sering-dibuka\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-klaim-awet-seharian\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-foto-botol-dan-bentuk-penawaran\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-menggunakan-nama-sementara-dalam-dokumen-kerja\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-membatasi-singkatan-dalam-percakapan-tentang-kandidat-domain\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-menyusun-bukti-untuk-klaim-pada-halaman-layanan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-menyepakati-nama-file-untuk-bahan-identitas-merek\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-memulihkan-konteks-dari-tangkapan-layar-percakapan-yang-terpotong\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-foto-sama-untuk-varian-berbeda\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-permintaan-jaminan-pujian\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-harga-dan-kesan-kuat\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-nama-pendek-dalam-percakapan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-memisahkan-contoh-pelanggan-dari-contoh-milik-usaha\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-nama-lini-dan-varian-di-kartu\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menyatukan-permintaan-pelanggan-yang-masuk-melalui-dua-kanal\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-menentukan-kata-yang-sengaja-tidak-dipakai-dalam-nama\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-menangani-instruksi-yang-datang-tidak-berurutan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-aksesori-foto-paket-parfum\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-nama-populer-tanpa-identitas\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-membuat-kartu-alasan-untuk-setiap-kandidat-nama\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-website-memutuskan-halaman-cabang-atau-satu-daftar-lokasi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-menyusun-daftar-kata-sebelum-merancang-nama-domain\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-layanan-membedakan-tanda-pesan-dibaca-dari-keputusan-pelanggan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-domain-memeriksa-nama-pada-label-cetak-berukuran-kecil\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-pengetahuan-parfum-petunjuk-warna-botol\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-lab-membandingkan-penawaran-alat\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-lab-kompatibilitas-consumable\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-website-pertahankan-url-produk\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-parfum-shortlist-preferensi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-wawasan-seo-crawl-index-ranking\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-wawasan-katalog-minta-penawaran-vs-harga-publik\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-website-audit-internal-link-produk-artikel\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-wawasan-editorial-panjang-vs-kelengkapan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-lab-lot-expiry-penerimaan-barang\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-029-membatalkan-permintaan-dengan-abortcontroller-tanpa-menganggap-server-melakukan-rollback\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-002-memahami-batas-json-stringify-saat-menyimpan-data-aplikasi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-028-menggunakan-permintaan-bersyarat-untuk-menghindari-pembaruan-yang-tertinggal\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-keamanan-aplikasi-024-saluran-laporan-kerentanan-perlu-jelas-tanpa-meminta-data-berlebihan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-024-memahami-put-sebagai-penggantian-representasi-sasaran\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-004-menggunakan-map-untuk-membentuk-hasil-baru-tanpa-mengira-objek-sudah-tersalin-mendalam\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-aksesibilitas-uji-030-memberi-kendali-terhadap-batas-waktu-pengisian\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-006-membedakan-hasil-find-yang-tidak-ditemukan-dari-item-yang-bernilai-undefined\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-026-memahami-options-dalam-pemeriksaan-komunikasi-http\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-005-memakai-filter-untuk-menyaring-item-tanpa-mengubah-arti-data-sumber\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-panduan-parfum-ukuran-konsentrasi-penawaran\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-026-menggunakan-promise-allsettled-untuk-memeriksa-hasil-setiap-pekerjaan\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-013-membaca-last-modified-sebagai-waktu-perubahan-menurut-server\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-keamanan-aplikasi-020-temuan-dependensi-rentan-perlu-ditindaklanjuti-bukan-hanya-dihitung\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-023-mengantisipasi-pengiriman-post-berulang-pada-formulir\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-008-membaca-400-sebagai-masalah-permintaan-yang-perlu-diperiksa\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-027-membedakan-kompresi-berkas-dari-kompresi-pengiriman-http\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-019-menguraikan-retry-after-tanpa-menganggap-nilainya-selalu-detik\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-keamanan-aplikasi-015-aturan-pembingkaian-halaman-harus-diterapkan-melalui-respons-yang-tepat\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-aksesibilitas-uji-022-mengumumkan-perubahan-status-tanpa-memindahkan-fokus\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-012-menghapus-nilai-berulang-dengan-set-tanpa-menyamakan-objek-berdasarkan-isi\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-010-menangani-429-dengan-jeda-dan-cakupan-batas-yang-jelas\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-021-menyusun-alamat-dengan-url-tanpa-mengandalkan-penggabungan-teks-mentah\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-019-menampilkan-waktu-dengan-zona-yang-ditentukan-secara-eksplisit\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-015-menggunakan-number-isnan-tanpa-menyamakannya-dengan-validasi-semua-angka\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-028-memahami-arti-response-ok-tanpa-menjadikannya-bukti-transaksi-selesai\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-keamanan-aplikasi-021-menghubungkan-berkas-rilis-dengan-sumber-dan-proses-pembangunannya\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-001-membaca-json-dengan-penanganan-kesalahan-yang-jelas\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-030-memisahkan-cache-pribadi-dari-cache-bersama\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-029-memahami-unduhan-sebagian-melalui-permintaan-range\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-020-menghindari-format-tanggal-ambigu-saat-memakai-date-parse\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-http-diagnostik-025-membedakan-keberhasilan-delete-dari-kesamaan-status-respons\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-javascript-data-antarmuka-013-memakai-map-untuk-menyimpan-pasangan-kunci-dan-nilai-yang-jelas\" itemscope itemtype=\"https://schema.org/Article\"></details><details class=\"archive-entry dirac-reading-card\" id=\"artikel-keamanan-aplikasi-014-perubahan-data-memerlukan-perlindungan-csrf-yang-tepat\" itemscope itemtype=\"https://schema.org/Article\"></details></section>"],"214587":["wQLC/5l1pu8tRqW96FUXfEMCVPmr983Rhem5+9mHkrrF+59/0VDN1lTW3NaiMELsmnURVtVYpy8QqMnYpKz5JA==","<section id=\"indeks-laboratorium-lengkap\"><nav id=\"referensi-laboratorium\" data-dirac-no-translate></nav></section>"],"246396":["Dese1KVTwhOFm/IGpgSeMcyFkkL9WxBl2TEd4hxVwcgQ4YSQHLxX1YBRsA7/6G1opVE5fFBZKy9Exc56KMbjGw==","<section class=\"section public-index-links\" id=\"katalog-produk-lengkap\" aria-labelledby=\"katalog-produk-lengkap-title\"><h2 id=\"katalog-produk-lengkap-title\"></h2></section>"],"250675":["N+EaXb8d3SvII9os3nQJgjq/dyNVQEGsYXdvao9bMF5yi6S4yfFK4cLbGU+DQ2iVv6rXPTHpyiNOf3VpDPS2XA==","<section class=\"public-index-links\"></section>"],"349598":["rsJMXR+EahkUU6ZdKnzsBINyF1u6OSu/EShlyLdccv6lxPv8WBXzrNsugBiOTrJriLIYm1xXo/OO/y1SDfV6/w==","<section class=\"section\" id=\"pustaka-artikel\"><details class=\"card\" id=\"indeks-berita-terbaru-2026\"></details></section>"]};
async function compactInactiveDirectories(source) {
  const parts=[]; let end=0;
  for(const m of source.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/gi)){
    const fixed=compactDirectoryBlocks[m[0].length];
    if(!fixed)continue;
    const bytes=new TextEncoder().encode(m[0]);
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-512',bytes));
    if(btoa(String.fromCharCode(...hash))!==fixed[0])continue;
    parts.push(source.slice(end,m.index),fixed[1]);end=m.index+m[0].length;
  }
  return parts.length?parts.join('')+source.slice(end):source;
}
async function compactBody(source) {
  const main=source.indexOf('<main'),end=source.indexOf('</main>',main);
  const body=/<body(?:\s[^>]*)?>/i.exec(source);
  if(!body || main<body.index || end<=main)throw Error('Invalid sitemap template');
  const start=body.index+body[0].length, through=end+7;
  // Inactive sitemap semantics must not compete with the selected item in crawler markup.
  const inactive=await compactInactiveDirectories(source.slice(start,through));
  const legacy=inactive.replace(/<!--[\s\S]*?-->|<(script|style|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<[A-Za-z][A-Za-z0-9:-]*\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/g,tag=>{
    if(/^<(?:script|style|textarea)\b|^<!--/i.test(tag))return tag;
    return tag.replace(/\sitemscope(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?(?=[\s>])/gi,'').replace(/\sitem(?:prop|type|id|ref)=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,'');
  });
  return [source.slice(0,start),'<div data-catalog-legacy-view hidden inert aria-hidden="true">'+legacy+'</div>'+source.slice(through)];
}
const compactTemplates=new Map();
async function compactTemplate(asset,url,request) {
  const tag=asset.headers.get('ETag')||'';
  const shared=/^"[^"]{1,128}"$/.test(tag)&&!request.headers.has('Authorization')&&!request.headers.has('Cookie')&&!asset.headers.has('Set-Cookie')&&!/private|no-store/i.test(asset.headers.get('Cache-Control')||'');
  const key=shared?url.origin+'/sitemap.html '+tag:'';
  if(key && compactTemplates.has(key)){
    await asset.body.cancel();
    return compactTemplates.get(key);
  }
  const create=(async()=>{
    const source=await asset.text(),cut=source.indexOf('</head>');
    if(cut<0)throw Error('Missing compact page template');
    const [prefix,suffix]=await compactBody(source.slice(cut));
    return {head:source.slice(0,cut),prefix,suffix};
  })();
  if(key) {
    compactTemplates.set(key,create);
    if(compactTemplates.size>2)compactTemplates.delete(compactTemplates.keys().next().value);
  }
  try{return await create}catch(e){if(key&&compactTemplates.get(key)===create)compactTemplates.delete(key);throw e}
}
async function compactResponse(request,env,url,field,value,l,topic){
  let asset;
  try{
    let view;
    if(field==='item'){
      const [row]=await compactRows(env,url.origin,[value]);
      if(request.method!=='HEAD')view=compactProductView(row,l);
    }else if(request.method!=='HEAD'){
      view=topic?await compactTopicView(topic[0],topic[1],l,keys=>compactRows(env,url.origin,keys)):compactHubView(l);
    }
    asset=await compactShell(env,url,request);
    if(asset.status!==200 || !asset.body || !/text\/html/i.test(asset.headers.get('Content-Type')||'')){await asset.body?.cancel();return compactError(503)}
    const hdrs=new Headers(asset.headers);
    for(const k of ['Content-Length','Content-Encoding','Content-MD5','ETag','Last-Modified','Content-Range','Accept-Ranges','Digest','Content-Digest','Repr-Digest'])hdrs.delete(k);
    hdrs.set('Content-Language',l);
    if(request.method==='HEAD'){await asset.body.cancel();return new Response(null,{status:200,headers:hdrs})}
    const template=await compactTemplate(asset,url,request);
    return new Response(compactHead(template.head,view,l,url)+template.prefix+view.html+template.suffix,{status:200,headers:hdrs});
  }catch{return compactError(503)}
}
function compactDispatch(request,env,url) {
  const pathname=url.pathname;
  const product=workbookProductPath.exec(pathname);
  const oldTopic=/^\/peta\/(c\d{3})\/(\d{3})(?:\.html)?$/.exec(pathname);
  const oldHub=/^\/katalog-produk(?:\.html)?$/.test(pathname);
  const oldMap=/^\/sitemap-produk-\d{2}\.xml$/.test(pathname);
  const isShell=/^\/(?:sitemap|produk)(?:\.html)?$/.test(pathname);
  if(!product && !oldTopic && !oldHub && !oldMap && !(isShell&&(url.searchParams.has('item')||url.searchParams.has('daftar'))))return;
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const lang=compactLanguage(url);
  if(!lang)return compactError(404);
  if(oldMap)return Response.redirect(new URL('/sitemap.xml',url.origin).href,301);
  if(product){
    const key=product[3]+product[4];
    if(product[1]!==product[3] || Number(product[2])!==Math.ceil(Number(product[4])/100) || !compactKeyInfo(key))return compactError(404);
    return Response.redirect(compactAddress(url,'item',key,lang).href,301);
  }
  if(oldTopic || oldHub) {
    const code=oldTopic?oldTopic[1]+'-'+oldTopic[2]:'produk';
    if(oldTopic&&!compactTopicCode(code))return compactError(404);
    return Response.redirect(compactAddress(url,'daftar',code,lang).href,301);
  }
  const items=url.searchParams.getAll('item'),topics=url.searchParams.getAll('daftar');
  if(items.length+topics.length!==1)return compactError(404);
  const field=items.length?'item':'daftar',value=(items.length?items:topics)[0];
  const group=field==='daftar'&&value!=='produk'?compactTopicCode(value):null;
  if((field==='item'&&!compactKeyInfo(value))||(field==='daftar'&&value!=='produk'&&!group))return compactError(404);
  if(pathname.startsWith('/produk'))return Response.redirect(compactAddress(url,field,value,lang).href,301);
  return compactResponse(request,env,url,field,value,lang,group);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cataloguePage = url.pathname.match(/^\/(katalog-[a-z]+(?:-[1-9][0-9]?)?)(?:\.html)?$/)?.[1];
    const workbookResponse = compactDispatch(request,env,url);
    if (workbookResponse) return workbookResponse;
    if ((request.method === 'GET' || request.method === 'HEAD') && (url.searchParams.has('produk') || url.searchParams.has('sku'))) {
      const lookup = replacementLookup(url,cataloguePage,detailPage.exec(url.pathname)?.[1]);
      if(lookup) {
        try {
          const replacement = await workbookReplacement(env,url,lookup);
          if(replacement) return replacement;
        } catch { /* An unverified alias cannot change an existing route. */ }
      }
    }
    if (cataloguePage && Object.hasOwn(catalogueRoutes, cataloguePage) && (request.method === 'GET' || request.method === 'HEAD')) {
      return catalogueResponse(request, env, url, cataloguePage, catalogueRoutes[cataloguePage]);
    }
    const page = detailPage.exec(url.pathname)?.[1];
    if (page && (request.method === 'GET' || request.method === 'HEAD')) {
      const detail = identify(url, page);
      if (detail) return detailResponse(request, env, url, page, detail);
    }
    const robots = url.pathname === '/robots.txt';
    const catalogueSitemap = url.pathname.match(/^\/sitemap-(katalog-[a-z]+(?:-[1-9][0-9]?)?)\.xml$/)?.[1];
    if (!robots && url.pathname !== '/sitemap.xml' && !sitemapPath.test(url.pathname) &&
        !(catalogueSitemap && (catalogueSitemap === 'katalog-laboratorium' || Object.hasOwn(catalogueRoutes, catalogueSitemap)))) {
      return env.ASSETS.fetch(request);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}});
    }
    url.search = '';
    const asset = await env.ASSETS.fetch(new Request(url));
    if (!asset.ok) return asset;
    const source = await asset.text();
    if (!templatePrefix.test(source)) {
      return new Response(null, {status: 503, headers: {'Cache-Control': 'no-store'}});
    }
    const origin = url.origin.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const template = source.replace(templatePrefix, '');
    const body = (robots ? template : template.replace(/^[ \t\r\n]+(?=<\?xml\b)/, '')).replaceAll('{{o}}', origin);
    return new Response(request.method === 'HEAD' ? null : body, {
      headers: {
        'Content-Type': robots ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  }
};
