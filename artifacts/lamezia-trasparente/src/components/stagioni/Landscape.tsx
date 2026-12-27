/**
 * Veduta di fantasia: Reventino, castello, case di Nicastro, Bastione di Malta.
 * I colori e gli elementi di stagione cambiano in stagioni.css.
 */
export function Landscape({ noSnow }: { noSnow: boolean }) {
  return (
    <svg
      viewBox="0 120 1200 520"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label="Il Reventino, le case di Nicastro, il Bastione di Malta e il mare in un’illustrazione che cambia con la stagione."
    >
      <defs>
      <linearGradient id="sg-stone" x1="0" x2="1">
      <stop offset="0" stopColor="hsl(36 59% 72%)"/>
      <stop offset=".55" stopColor="hsl(34 47% 63%)"/>
      <stop offset="1" stopColor="hsl(32 35% 49%)"/>
      </linearGradient>
      <linearGradient id="sg-mist" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="hsl(0 0% 100%)" stopOpacity="0"/>
      <stop offset=".5" stopColor="hsl(0 0% 100%)" stopOpacity=".3"/>
      <stop offset="1" stopColor="hsl(0 0% 100%)" stopOpacity="0"/>
      </linearGradient>
      <g id="sg-olive">
      <path d="M-4 0c2-10-5-14-3-26h4l3 9 4-9h4c0 12-6 15-3 26z" fill="hsl(30 29% 27%)"/>
      <path d="M-28-31c-4-16 11-25 21-22 6-10 27-8 29 4 13 2 13 19 2 23-15 6-43 6-52-5z" fill="hsl(87 19% 43%)"/>
      <path d="M-20-40c4-9 14-12 22-8 6-6 16-4 18 3-9-3-13 2-18 5-6-4-14-4-22 0z" fill="hsl(81 21% 55%)"/>
      </g>
      <g id="sg-oranges" fill="hsl(28 100% 59%)">
      <circle cx="-16" cy="-34" r="3.4"/>
      <circle cx="-3" cy="-42" r="3.4"/>
      <circle cx="10" cy="-33" r="3.4"/>
      <circle cx="21" cy="-39" r="3.4"/>
      <circle cx="2" cy="-28" r="3.4"/>
      </g>
      </defs>
      <circle className="sg-m sg-caldo" cx="452" cy="232" r="92" fill="hsl(47 100% 92%)" opacity=".35"/>
      <circle className="sg-m sg-caldo" cx="452" cy="232" r="62" fill="hsl(47 100% 92%)"/>
      <circle className="sg-m sg-freddo" cx="430" cy="226" r="32" fill="hsl(48 86% 94%)"/>
      <path fill="var(--mt)" opacity=".45" d="M0 372 90 330 190 350 300 290 400 318 520 262 700 250 820 262 930 236 1050 276 1200 250V640H0z"/>
      <path fill="var(--mt)" d="M0 440 120 392 250 350 330 330 420 292 500 246 560 214 612 200 660 218 720 262 800 300 880 318 980 300 1080 322 1200 372V640H0z"/>
      <path fill="hsl(201 58% 9%)" opacity=".16" d="M612 200 660 218 720 262 800 300 880 318 980 300 1080 322 1200 372V470H700l-40-70 26-62-44-54z"/>
      <path fill="hsl(201 58% 9%)" opacity=".1" d="M500 246 470 300l24 40-34 70H330l60-60 30-58zM560 214l-14 50 22 46-20 90h60l-6-90 18-50z"/>
      <path className="sg-m sg-neve" fill="hsl(192 45% 98%)" d="M612 200 560 214 500 246 440 281l34 3 24-13 16 22 32-27 24 36 32-32 20 40 28-36 22 26 22-22 28 16-42-26-40-30-20-14z"/>
      <path className="sg-m sg-neve" fill="hsl(201 36% 72%)" opacity=".75" d="M612 200 660 218 720 262 746 280l-24-10-22 22-22-26-28 36-8-26 14-30-22-26z"/>
      <path className="sg-m sg-freddo" fill="hsl(192 38% 97%)" d="M612 200 560 214 528 231l18 5 20-10 16 18 24-20 18 16 20-14 16 8z"/>
      <path d="M20 400l-5 15h11zM35 405l-5 14h10zM50 403l-6 17h12zM65 396l-6 18h13zM80 395l-6 18h12zM95 395l-5 14h10zM110 399l-8 21h15zM125 395l-6 16h11zM140 401l-8 22h16zM155 400l-6 17h12zM170 404l-5 14h10zM185 402l-6 16h12zM200 391l-5 15h10zM215 392l-7 21h15zM230 389l-7 19h13zM245 395l-6 17h12zM260 392l-5 14h10zM275 384l-5 16h11zM290 391l-6 18h12zM305 385l-7 19h13zM320 385l-6 16h12zM335 389l-7 20h14zM350 380l-7 19h13zM365 382l-8 22h15zM380 383l-6 16h12zM395 386l-5 15h10zM410 376l-7 21h15zM425 371l-6 18h13zM440 369l-7 20h14zM455 378l-7 19h13zM470 378l-6 17h12zM485 375l-7 19h14zM500 372l-6 18h13zM515 376l-8 22h16zM530 370l-7 20h14zM545 364l-7 20h14zM560 372l-8 23h16zM575 375l-6 16h11zM590 369l-7 20h14zM605 364l-6 18h13zM620 367l-5 15h10zM635 366l-7 21h15zM650 368l-6 16h11zM665 372l-8 22h15zM680 369l-6 18h13zM695 377l-8 22h15zM710 382l-8 22h15zM725 376l-6 17h12zM740 378l-8 22h15zM755 388l-5 15h11zM770 379l-6 16h11zM785 381l-6 18h13zM800 387l-6 16h11zM815 381l-6 18h12zM830 387l-7 19h13zM845 397l-7 20h14zM860 392l-7 19h14zM875 395l-5 14h10zM890 399l-7 21h15zM905 400l-7 21h15zM920 394l-6 17h12zM935 391l-7 20h14zM950 392l-5 14h10zM965 394l-5 15h11zM980 397l-5 14h10zM995 393l-5 15h11zM1010 395l-6 17h12zM1025 394l-8 22h15zM1040 403l-5 15h11zM1055 398l-6 17h12zM1070 400l-5 15h10zM1085 407l-8 23h16zM1100 402l-6 18h13zM1115 397l-5 15h10zM1130 401l-6 16h11zM1145 408l-5 15h11zM1160 397l-8 22h16zM1175 404l-5 15h11z" fill="var(--h1)" className="sg-wood"/>
      <path d="M20 400l-5 15h11zM35 405l-5 14h10zM50 403l-6 17h12zM65 396l-6 18h13zM80 395l-6 18h12zM95 395l-5 14h10zM110 399l-8 21h15zM125 395l-6 16h11zM140 401l-8 22h16zM155 400l-6 17h12zM170 404l-5 14h10zM185 402l-6 16h12zM200 391l-5 15h10zM215 392l-7 21h15zM230 389l-7 19h13zM245 395l-6 17h12zM260 392l-5 14h10zM275 384l-5 16h11zM290 391l-6 18h12zM305 385l-7 19h13zM320 385l-6 16h12zM335 389l-7 20h14zM350 380l-7 19h13zM365 382l-8 22h15zM380 383l-6 16h12zM395 386l-5 15h10zM410 376l-7 21h15zM425 371l-6 18h13zM440 369l-7 20h14zM455 378l-7 19h13zM470 378l-6 17h12zM485 375l-7 19h14zM500 372l-6 18h13zM515 376l-8 22h16zM530 370l-7 20h14zM545 364l-7 20h14zM560 372l-8 23h16zM575 375l-6 16h11zM590 369l-7 20h14zM605 364l-6 18h13zM620 367l-5 15h10zM635 366l-7 21h15zM650 368l-6 16h11zM665 372l-8 22h15zM680 369l-6 18h13zM695 377l-8 22h15zM710 382l-8 22h15zM725 376l-6 17h12zM740 378l-8 22h15zM755 388l-5 15h11zM770 379l-6 16h11zM785 381l-6 18h13zM800 387l-6 16h11zM815 381l-6 18h12zM830 387l-7 19h13zM845 397l-7 20h14zM860 392l-7 19h14zM875 395l-5 14h10zM890 399l-7 21h15zM905 400l-7 21h15zM920 394l-6 17h12zM935 391l-7 20h14zM950 392l-5 14h10zM965 394l-5 15h11zM980 397l-5 14h10zM995 393l-5 15h11zM1010 395l-6 17h12zM1025 394l-8 22h15zM1040 403l-5 15h11zM1055 398l-6 17h12zM1070 400l-5 15h10zM1085 407l-8 23h16zM1100 402l-6 18h13zM1115 397l-5 15h10zM1130 401l-6 16h11zM1145 408l-5 15h11zM1160 397l-8 22h16zM1175 404l-5 15h11z" fill="hsl(201 58% 9%)" opacity=".22"/>
      <path className="sg-m sg-neve sg-pioggia" fill="url(#sg-mist)" d="M0 316h1200v110H0z"/>
      <path fill="var(--h1)" d="M0 470C150 430 260 372 390 372c120 0 170 44 290 50 150 8 300-50 520-16v240H0z"/>
      <path fill="hsl(201 58% 9%)" opacity=".08" d="M390 372c120 0 170 44 290 50 150 8 300-50 520-16v60c-260-34-400 20-560 10-120-8-130-104-250-104z"/>
      <g className="sg-dim">
      <path d="M352 330h30v52h-30zM386 346h42v34h-42zM430 322h24v60h-24z" fill="hsl(33 31% 57%)"/>
      <path d="M372 330h10v52h-10zM446 322h8v60h-8zM418 346h10v34h-10z" fill="hsl(26 51% 15%)" opacity=".2"/>
      <path d="M352 331v-10h7v6h8v-6h7v6h8v4zM430 323l8-11 6 6 10-8v13z" fill="hsl(33 31% 57%)"/>
      <path d="M362 342h8v13h-8zM438 338h7v13h-7zM400 380v-14a6 6 0 0 1 12 0v14z" fill="hsl(26 25% 24%)"/>
      <path d="M462 384h34v62h-34z" fill="hsl(32 60% 75%)"/>
      <path d="M486 384h10v62h-10z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M458 385 479 372 500 385z" fill="hsl(13 61% 43%)"/>
      <path d="M479 372 500 385H483z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M502 396h46v50h-46z" fill="hsl(36 64% 87%)"/>
      <path d="M535 396h13v50h-13z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M498 397 525 380 552 397z" fill="hsl(15 61% 48%)"/>
      <path d="M525 380 552 397H531z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M412 398h44v48h-44z" fill="hsl(36 63% 91%)"/>
      <path d="M444 398h12v48h-12z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M408 399 434 383 460 399z" fill="hsl(15 61% 48%)"/>
      <path d="M434 383 460 399H439z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M550 382h36v64h-36z" fill="hsl(30 66% 81%)"/>
      <path d="M576 382h10v64h-10z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M546 383 568 370 590 383z" fill="hsl(16 60% 53%)"/>
      <path d="M568 370 590 383H572z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M634 404h40v44h-40z" fill="hsl(32 60% 75%)"/>
      <path d="M663 404h11v44h-11z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M630 405 654 390 678 405z" fill="hsl(13 61% 43%)"/>
      <path d="M654 390 678 405H659z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M352 414h42v46h-42z" fill="hsl(30 66% 81%)"/>
      <path d="M382 414h12v46h-12z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M348 415 373 400 398 415z" fill="hsl(16 60% 53%)"/>
      <path d="M373 400 398 415H378z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M398 426h34v52h-34z" fill="hsl(31 54% 70%)"/>
      <path d="M422 426h10v52h-10z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M394 427 415 414 436 427z" fill="hsl(13 61% 43%)"/>
      <path d="M415 414 436 427H419z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M436 432h46v44h-46z" fill="hsl(36 63% 91%)"/>
      <path d="M469 432h13v44h-13z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M432 433 459 416 486 433z" fill="hsl(15 61% 48%)"/>
      <path d="M459 416 486 433H465z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M486 434h42v44h-42z" fill="hsl(32 60% 75%)"/>
      <path d="M516 434h12v44h-12z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M482 435 507 420 532 435z" fill="hsl(13 61% 43%)"/>
      <path d="M507 420 532 435H512z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M532 424h36v54h-36z" fill="hsl(36 64% 87%)"/>
      <path d="M558 424h10v54h-10z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M528 425 550 412 572 425z" fill="hsl(15 61% 48%)"/>
      <path d="M550 412 572 425H554z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M572 438h44v40h-44z" fill="hsl(30 66% 81%)"/>
      <path d="M604 438h12v40h-12z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M568 439 594 423 620 439z" fill="hsl(16 60% 53%)"/>
      <path d="M594 423 620 439H599z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M620 428h46v48h-46z" fill="hsl(36 63% 91%)"/>
      <path d="M653 428h13v48h-13z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M616 429 643 412 670 429z" fill="hsl(15 61% 48%)"/>
      <path d="M643 412 670 429H649z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M308 430h38v46h-38z" fill="hsl(36 64% 87%)"/>
      <path d="M335 430h11v46h-11z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M304 431 327 417 350 431z" fill="hsl(15 61% 48%)"/>
      <path d="M327 417 350 431H332z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M268 440h36v36h-36z" fill="hsl(31 54% 70%)"/>
      <path d="M294 440h10v36h-10z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M264 441 286 428 308 441z" fill="hsl(13 61% 43%)"/>
      <path d="M286 428 308 441H290z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M668 440h38v38h-38z" fill="hsl(32 60% 75%)"/>
      <path d="M695 440h11v38h-11z" fill="hsl(26 51% 15%)" opacity=".14"/>
      <path d="M664 441 687 427 710 441z" fill="hsl(13 61% 43%)"/>
      <path d="M687 427 710 441H692z" fill="hsl(14 76% 13%)" opacity=".2"/>
      <path d="M592 350h28v94h-28z" fill="hsl(37 65% 82%)"/>
      <path d="M611 350h9v94h-9z" fill="hsl(26 51% 15%)" opacity=".15"/>
      <path d="M588 351l18-28 18 28z" fill="hsl(15 61% 48%)"/>
      <path d="M606 323l18 28h-12z" fill="hsl(14 76% 13%)" opacity=".22"/>
      <path d="M590 374h32v4h-32z" fill="hsl(35 43% 63%)"/>
      </g>
      <path d="M469 393h7v10h-7zM482 393h7v10h-7zM469 413h7v10h-7zM482 413h7v10h-7zM513 405h7v10h-7zM530 405h7v10h-7zM513 425h7v10h-7zM530 425h7v10h-7zM422 407h7v10h-7zM439 407h7v10h-7zM422 427h7v10h-7zM439 427h7v10h-7zM557 391h7v10h-7zM572 391h7v10h-7zM557 411h7v10h-7zM572 411h7v10h-7zM643 413h7v10h-7zM658 413h7v10h-7zM361 423h7v10h-7zM378 423h7v10h-7zM361 443h7v10h-7zM378 443h7v10h-7zM405 435h7v10h-7zM418 435h7v10h-7zM405 455h7v10h-7zM418 455h7v10h-7zM447 441h7v10h-7zM464 441h7v10h-7zM495 443h7v10h-7zM512 443h7v10h-7zM539 433h7v10h-7zM554 433h7v10h-7zM539 453h7v10h-7zM554 453h7v10h-7zM582 447h7v10h-7zM599 447h7v10h-7zM631 437h7v10h-7zM648 437h7v10h-7zM631 457h7v10h-7zM648 457h7v10h-7zM316 439h7v10h-7zM331 439h7v10h-7zM316 459h7v10h-7zM331 459h7v10h-7zM275 449h7v10h-7zM290 449h7v10h-7zM676 449h7v10h-7zM691 449h7v10h-7zM601 372v-9a5 5 0 0 1 10 0v9z" fill="var(--win)"/>
      <g className="sg-m sg-neve sg-freddo" fill="hsl(0 0% 100%)">
      <circle className="sg-smoke" cx="530" cy="372" r="6"/>
      <circle className="sg-smoke" cx="382" cy="394" r="5" style={{ animationDelay: "-2s" }}/>
      <circle className="sg-smoke" cx="650" cy="382" r="6" style={{ animationDelay: "-4s" }}/>
      </g>
      <path fill="var(--h2)" d="M0 512c180-34 330-40 520-32 220 10 420-14 680 2v160H0z"/>
      <path fill="hsl(0 0% 100%)" opacity=".07" d="M0 512c180-34 330-40 520-32 220 10 420-14 680 2v9c-260-14-460 10-680 0-190-8-340 0-520 34z"/>
      <g className="sg-dim">
      <use href="#sg-olive" transform="translate(118 520) scale(1)"/>
      <use href="#sg-olive" transform="translate(226 506) scale(0.9)"/>
      <use href="#sg-olive" transform="translate(352 524) scale(1.05)"/>
      <use href="#sg-olive" transform="translate(604 512) scale(0.8)"/>
      <use href="#sg-olive" transform="translate(930 514) scale(1)"/>
      <use href="#sg-olive" transform="translate(1030 526) scale(1.1)"/>
      <use href="#sg-olive" transform="translate(1130 510) scale(0.95)"/>
      </g>
      <g className="sg-m sg-neve">
      <use href="#sg-oranges" transform="translate(226 506) scale(0.9)"/>
      <use href="#sg-oranges" transform="translate(352 524) scale(1.05)"/>
      <use href="#sg-oranges" transform="translate(930 514) scale(1)"/>
      </g>
      <path fill="var(--sand)" d="M0 572c300-26 560-22 1200-12v80H0z"/>
      <ellipse cx="786" cy="567" rx="122" ry="8" fill="hsl(201 58% 9%)" opacity=".22"/>
      <g className="sg-dim">
      <path d="M688 568 704 470h148l16 98z" fill="url(#sg-stone)"/>
      <path d="M704 392h148v80H704z" fill="url(#sg-stone)"/>
      <path d="M850 380h14v92l16 95-14 1-14-96z" fill="hsl(32 38% 40%)"/>
      <path d="M704 412H852M704 432H852M704 452H852M701 492H855M698 512H858M695 532H861M692 550H864" stroke="hsl(30 50% 24%)" strokeWidth="1.2" opacity=".22" fill="none"/>
      <path d="M699 465h157q5 5 0 10H699q-5-5 0-10z" fill="hsl(39 67% 82%)"/>
      <path d="M856 465l12 0q4 5 0 10l-12 0z" fill="hsl(33 36% 54%)"/>
      <path d="M694 350h162v30H694z" fill="url(#sg-stone)"/>
      <path d="M856 350h14v30h-14z" fill="hsl(32 38% 40%)"/>
      <path d="M690 344h170v7H690z" fill="hsl(39 67% 82%)"/>
      <path d="M860 344h13v7h-13z" fill="hsl(33 36% 54%)"/>
      <path d="M694 380h176v4c-6 0-9 5-9 12h-9c0-7-3-12-8-12s-8 5-8 12h-9c0-7-3-12-8-12s-8 5-8 12h-9c0-7-3-12-8-12s-8 5-8 12h-9c0-7-3-12-8-12s-8 5-8 12h-9c0-7-3-12-8-12s-8 5-8 12h-9c0-7-3-12-8-12s-8 5-8 12h-9c0-7-4-12-10-12z" fill="hsl(33 38% 53%)"/>
      <path d="M770 402h18v9q0 7-9 11-9-4-9-11z" fill="hsl(40 65% 88%)"/>
      <path d="M779 404v15M772 411h14" stroke="hsl(33 37% 45%)" strokeWidth="2"/>
      <path d="M759 450h40v5h-7v112h-26V455h-7z" fill="hsl(33 41% 56%)"/>
      <path d="M766 480h26M766 500h26M766 520h26M766 540h26" stroke="hsl(30 50% 24%)" strokeWidth="1.5" opacity=".35"/>
      </g>
      <path d="M767 450v-18a12 12 0 0 1 24 0v18zM722 414h9v16h-9zM822 414h8v16h-8z" fill="var(--win)"/>
      {noSnow && (
      <g className="sg-m sg-neve">
      <path d="M560 470h20v100h-20z" fill="hsl(0 0% 100%)"/>
      <path d="M560 550h20v20h-20zM560 510h20v20h-20zM560 470h20v20h-20z" fill="hsl(9 70% 51%)"/>
      <path d="M580 560h7M580 520h7M580 480h7" stroke="hsl(0 0% 100%)" strokeWidth="2.5"/>
      <text className="sg-scale" x="552" y="576" textAnchor="end">0 cm</text>
      <text className="sg-scale" x="552" y="497" textAnchor="end">20</text>
      </g>
      )}
      <g className="sg-m sg-neve sg-pioggia">
      <path d="M634 568c0-28 5-38 14-38s14 10 14 38z" fill="hsl(9 63% 44%)"/>
      <path d="M648 530c9 0 14 10 14 38h-9c1-16 0-28-5-38z" fill="hsl(8 68% 29%)"/>
      <circle cx="648" cy="523" r="7.5" fill="hsl(26 64% 73%)"/>
      <path d="M640 521a8 8 0 0 1 16 0z" fill="hsl(19 27% 18%)"/>
      <path d="M657 542V497" stroke="hsl(205 26% 18%)" strokeWidth="3"/>
      <path d="M619 507a38 31 0 0 1 76 0c-9-6-17-6-25 0-9-6-17-6-26 0-8-6-16-6-25 0z" fill="hsl(21 100% 65%)"/>
      <path d="M657 476a38 31 0 0 1 38 31c-9-6-17-6-25 0 0-14-4-24-13-31z" fill="hsl(19 70% 51%)"/>
      </g>
      <g className="sg-m sg-freddo">
      <path d="M634 568c0-28 5-38 14-38s14 10 14 38z" fill="hsl(218 47% 29%)"/>
      <circle cx="648" cy="523" r="7.5" fill="hsl(26 64% 73%)"/>
      <path d="M639 530h19v7h-19zM653 535h7v18h-7z" fill="hsl(21 100% 65%)"/>
      <path d="M639 521a9 9 0 0 1 18 0z" fill="hsl(21 100% 65%)"/>
      </g>
      <g className="sg-m sg-caldo">
      <path d="M634 576 646 506" stroke="hsl(0 0% 100%)" strokeWidth="4"/>
      <path d="M598 515a50 42 0 0 1 98 17z" fill="hsl(9 78% 54%)"/>
      <path d="M630 484a50 42 0 0 1 17-2l0 41-17-3z" fill="hsl(0 0% 100%)"/>
      <path d="M664 488a50 42 0 0 1 32 44l-16-3c0-18-6-32-16-41z" fill="hsl(9 76% 41%)"/>
      <path d="M572 577h44l13-13 5 4-16 15h-46z" fill="hsl(185 84% 27%)"/>
      <path d="M500 250q7-8 14 0 7-8 14 0M545 278q6-7 12 0 6-7 12 0M690 236q6-7 12 0 6-7 12 0" fill="none" stroke="hsl(21 70% 21%)" strokeWidth="2.5" strokeLinecap="round"/>
      </g>
      <path className="sg-wave sg-wave-far" fill="var(--sea)" opacity=".55" d="M-60 592q23-10 46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0v80H-60z"/>
      <g className="sg-boat sg-m sg-freddo sg-caldo">
      <path d="M428 588h70l-10 18h-48z" fill="hsl(41 42% 93%)"/>
      <path d="M428 588h70l-3 6h-64z" fill="hsl(9 70% 51%)"/>
      <path d="M462 588v-44l26 40z" fill="hsl(0 0% 100%)"/>
      </g>
      <path className="sg-wave" fill="var(--sea)" d="M-60 602q23-12 46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0v80H-60z"/>
    </svg>
  );
}
