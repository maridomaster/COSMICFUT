/**
 * (02/12) Banco de ÍCONES (lendas aposentadas) que podem surgir como "regens" na base dos clubes do PRÓPRIO país.
 * Por país (id de `countries.json`): "Nome|POS|potencial" separados por ';'. POS: GK, FB (lateral), CB, MF, FW.
 * Só jogadores já aposentados (quem ainda joga já está no banco de dados real do jogo).
 */
export const ICONS_RAW: Record<number, string> = {
  // Brasil
  29: 'Pelé|FW|98;Ronaldo|FW|96;Ronaldinho|MF|95;Garrincha|FW|95;Zico|MF|94;Romário|FW|94;Rivaldo|MF|93;Kaká|MF|93;' +
    'Cafu|FB|92;Roberto Carlos|FB|92;Sócrates|MF|92;Rivellino|MF|92;Jairzinho|FW|92;Didi|MF|92;Tostão|FW|91;Gérson|MF|91;' +
    'Nílton Santos|FB|91;Carlos Alberto Torres|FB|91;Falcão|MF|91;Leônidas|FW|91;Zizinho|MF|91;Djalma Santos|FB|90;' +
    'Careca|FW|90;Bebeto|FW|90;Friedenreich|FW|90;Adriano|FW|89;Júlio César|GK|89;Lúcio|CB|89;Vavá|FW|89;Ademir|FW|89;' +
    'Raí|MF|89;Júnior|FB|89;Gilmar|GK|89;Roberto Dinamite|FW|89;Ademir da Guia|MF|89;Taffarel|GK|88;Dida|GK|88;Aldair|CB|88;' +
    'Zagallo|FW|88;Dunga|MF|88;Juninho Pernambucano|MF|88;Leonardo|MF|88;Leandro|FB|88;Luís Pereira|CB|88;Mozer|CB|88;' +
    'Rogério Ceni|GK|88;Toninho Cerezo|MF|88;Reinaldo|FW|88;Paulo César Caju|MF|88;Clodoaldo|MF|88;Dirceu Lopes|MF|88;' +
    'Pepe Macia|FW|88;Renato Gaúcho|FW|88;Juan Silveira|CB|87;Mauro Silva|MF|87;Gilberto Silva|MF|87;Zé Roberto|MF|87;' +
    'Edmundo|FW|87;Djalminha|MF|87;Alex de Souza|MF|87;Branco|FB|87;Jorginho|FB|87;Oscar Bernardi|CB|87;Ricardo Rocha|CB|87;' +
    'Marcos|GK|87;Emerson Leão|GK|87;Éder Aleixo|FW|87;Müller|FW|87;Marcelinho Carioca|MF|87;Amoroso|FW|87;Robinho|FW|87;' +
    'Luís Fabiano|FW|87;Nelinho|FB|87;Marinho Chagas|FB|87;Zetti|GK|86;Denílson|FW|86;Edílson|FW|86;Élber|FW|86;Neto|MF|86;' +
    'Evair|FW|86;Fred|FW|86;Zé Maria|FB|86;Wladimir|FB|85;Josimar|FB|85',
  // Argentina
  11: 'Maradona|MF|98;Di Stéfano|FW|97;Batistuta|FW|93;Sívori|FW|92;Kempes|FW|91;Passarella|CB|91;Riquelme|MF|91;Agüero|FW|91;' +
    'José Manuel Moreno|FW|91;Crespo|FW|90;Zanetti|FB|90;Redondo|MF|90;Pedernera|FW|90;Ayala|CB|89;Verón|MF|89;Caniggia|FW|89;' +
    'Fillol|GK|89;Tévez|FW|89;Labruna|FW|89;Bochini|MF|89;Ruggeri|CB|89;Ortega|MF|88;Burruchaga|MF|88;Ardiles|MF|88;Simeone|MF|88;' +
    'Aimar|MF|88;Higuaín|FW|88;Mascherano|MF|88;Walter Samuel|CB|88;Valdano|FW|88;Saviola|FW|87;Cambiasso|MF|87;Sorín|FB|87;' +
    'Houseman|FW|87;Palermo|FW|87;Gallardo|MF|87;Diego Milito|FW|87;Goycochea|GK|86;Heinze|FB|86;Abbondanzieri|GK|86;Pumpido|GK|86;' +
    'Bertoni|FW|86;Luque|FW|86;Lavezzi|FW|86;Burdisso|CB|85',
  // Inglaterra
  97: 'Bobby Charlton|MF|94;Bobby Moore|CB|93;Alan Shearer|FW|92;Wayne Rooney|FW|92;Steven Gerrard|MF|92;Frank Lampard|MF|92;' +
    'Gordon Banks|GK|92;Stanley Matthews|FW|92;Gary Lineker|FW|91;David Beckham|MF|91;Paul Scholes|MF|91;Paul Gascoigne|MF|91;' +
    'Peter Shilton|GK|91;Kevin Keegan|FW|91;Jimmy Greaves|FW|91;Tom Finney|FW|91;Michael Owen|FW|91;Duncan Edwards|MF|91;' +
    'Bryan Robson|MF|90;John Terry|CB|90;Rio Ferdinand|CB|90;Ashley Cole|FB|90;Dixie Dean|FW|90;Sol Campbell|CB|89;Tony Adams|CB|89;' +
    'Geoff Hurst|FW|89;Glenn Hoddle|MF|89;John Barnes|FW|89;David Seaman|GK|89;Billy Wright|CB|89;Ian Wright|FW|88;' +
    'Robbie Fowler|FW|88;Gary Neville|FB|88;Stuart Pearce|FB|88;Peter Beardsley|FW|88;Ray Clemence|GK|88;Martin Peters|MF|88;' +
    'Nat Lofthouse|FW|88;Emlyn Hughes|CB|88;Trevor Francis|FW|88;Chris Waddle|MF|87;Teddy Sheringham|FW|87;Jamie Carragher|CB|87;' +
    'Des Walker|CB|87;Terry Butcher|CB|87;Ray Wilkins|MF|87;Roger Hunt|FW|87;Michael Carrick|MF|87;Joe Cole|MF|87;Ledley King|CB|87;' +
    'Jack Charlton|CB|87;Nobby Stiles|MF|86;Les Ferdinand|FW|86;Owen Hargreaves|MF|86;Jermain Defoe|FW|86;Peter Crouch|FW|85',
  // Espanha
  65: 'Iniesta|MF|94;Xavi|MF|93;Iker Casillas|GK|93;Raúl|FW|92;Luis Suárez Miramontes|MF|92;Paco Gento|FW|92;Kubala|FW|92;' +
    'Puyol|CB|91;David Villa|FW|91;Xabi Alonso|MF|90;Fernando Torres|FW|90;Fernando Hierro|CB|90;David Silva|MF|90;' +
    'Butragueño|FW|89;Zarra|FW|89;Guardiola|MF|89;Cesc Fàbregas|MF|89;Sergio Busquets|MF|89;Gerard Piqué|CB|89;Amancio|FW|89;' +
    'Iribar|GK|89;Zubizarreta|GK|88;Arconada|GK|88;Camacho|FB|88;Míchel|MF|88;Luis Enrique|MF|88;Gaizka Mendieta|MF|88;' +
    'Santillana|FW|88;Pirri|MF|88;Fernando Morientes|FW|87;Guti|MF|87;Víctor Valdés|GK|87;Quini|FW|87;Luis Aragonés|FW|87;' +
    'Juanito|FW|87;Marcos Senna|MF|86;Joaquín|FW|86;Miguel Ángel Nadal|CB|86;Joan Capdevila|FB|85;Abelardo|CB|85;Julio Salinas|FW|85',
  // Itália
  104: 'Paolo Maldini|FB|95;Franco Baresi|CB|94;Roberto Baggio|FW|94;Gianluigi Buffon|GK|94;Francesco Totti|FW|93;Andrea Pirlo|MF|93;' +
    'Giuseppe Meazza|FW|93;Alessandro Del Piero|FW|92;Dino Zoff|GK|92;Fabio Cannavaro|CB|92;Alessandro Nesta|CB|92;Gianni Rivera|MF|92;' +
    'Gaetano Scirea|CB|92;Valentino Mazzola|MF|92;Sandro Mazzola|MF|91;Gigi Riva|FW|91;Paolo Rossi|FW|91;Giacinto Facchetti|FB|91;' +
    'Silvio Piola|FW|91;Christian Vieri|FW|90;Giampiero Boniperti|FW|90;Claudio Gentile|CB|89;Roberto Mancini|FW|89;Gianluca Vialli|FW|89;' +
    'Filippo Inzaghi|FW|89;Giuseppe Bergomi|CB|89;Gianfranco Zola|FW|89;Marco Tardelli|MF|89;Giorgio Chiellini|CB|89;Bruno Conti|FW|88;' +
    'Giancarlo Antognoni|MF|88;Gennaro Gattuso|MF|88;Daniele De Rossi|MF|88;Walter Zenga|GK|88;Antonio Cabrini|FB|88;' +
    'Alessandro Costacurta|CB|88;Demetrio Albertini|MF|88;Roberto Donadoni|MF|88;Giuseppe Signori|FW|88;Alessandro Altobelli|FW|88;' +
    'Gianluca Zambrotta|FB|88;Luca Toni|FW|87;Leonardo Bonucci|CB|87;Antonio Di Natale|FW|87;Angelo Peruzzi|GK|87;Francesco Toldo|GK|87;' +
    'Mauro Camoranesi|MF|86;Andrea Barzagli|CB|86;Fabio Grosso|FB|85;Dino Baggio|MF|85',
  // Alemanha
  3: 'Franz Beckenbauer|CB|96;Gerd Müller|FW|95;Lothar Matthäus|MF|93;Karl-Heinz Rummenigge|FW|92;Oliver Kahn|GK|92;' +
    'Philipp Lahm|FB|91;Sepp Maier|GK|91;Uwe Seeler|FW|91;Fritz Walter|MF|91;Matthias Sammer|CB|91;Toni Kroos|MF|91;' +
    'Miroslav Klose|FW|90;Bastian Schweinsteiger|MF|90;Michael Ballack|MF|90;Jürgen Klinsmann|FW|90;Paul Breitner|FB|90;' +
    'Günter Netzer|MF|90;Rudi Völler|FW|89;Wolfgang Overath|MF|89;Helmut Rahn|FW|89;Andreas Brehme|FB|89;Jürgen Kohler|CB|89;' +
    'Mesut Özil|MF|89;Bernd Schuster|MF|89;Stefan Effenberg|MF|89;Berti Vogts|FB|88;Thomas Häßler|MF|88;Andreas Möller|MF|88;' +
    'Pierre Littbarski|FW|88;Harald Schumacher|GK|88;Jens Lehmann|GK|88;Mats Hummels|CB|88;Uli Hoeneß|FW|88;Bodo Illgner|GK|87;' +
    'Per Mertesacker|CB|87;Mario Gomez|FW|87;Lukas Podolski|FW|87;Jérôme Boateng|CB|87;Horst Hrubesch|FW|87;Klaus Allofs|FW|87;' +
    'Hans-Peter Briegel|FB|87;Felix Magath|MF|87;Oliver Bierhoff|FW|87;Mehmet Scholl|MF|87;Christian Ziege|FB|86;Thomas Berthold|FB|85',
  // França
  72: 'Zinedine Zidane|MF|96;Michel Platini|MF|95;Thierry Henry|FW|94;Raymond Kopa|MF|92;Just Fontaine|FW|91;Jean-Pierre Papin|FW|91;' +
    'Lilian Thuram|FB|91;Marcel Desailly|CB|91;Patrick Vieira|MF|91;Eric Cantona|FW|91;Laurent Blanc|CB|90;David Trezeguet|FW|90;' +
    'Franck Ribéry|FW|90;Didier Deschamps|MF|89;Claude Makélélé|MF|89;Robert Pirès|MF|89;Bixente Lizarazu|FB|89;Jean Tigana|MF|89;' +
    'Alain Giresse|MF|89;Youri Djorkaeff|MF|89;Raphaël Varane|CB|89;Fabien Barthez|GK|88;Marius Trésor|CB|88;Nicolas Anelka|FW|88;' +
    'Manuel Amoros|FB|88;Emmanuel Petit|MF|87;Dominique Rocheteau|FW|87;Maxime Bossis|CB|87;William Gallas|CB|87;' +
    'Christian Karembeu|MF|86;Sylvain Wiltord|FW|86;Frank Leboeuf|CB|86;Joël Bats|GK|86;Eric Abidal|FB|86;Florent Malouda|MF|86;' +
    'Samir Nasri|MF|86;Blaise Matuidi|MF|86;Bernard Lama|GK|86',
  // Holanda
  85: 'Johan Cruyff|FW|97;Marco van Basten|FW|95;Ruud Gullit|MF|93;Dennis Bergkamp|FW|93;Frank Rijkaard|MF|92;Arjen Robben|FW|92;' +
    'Johan Neeskens|MF|91;Clarence Seedorf|MF|91;Ruud van Nistelrooy|FW|91;Robin van Persie|FW|91;Edwin van der Sar|GK|91;' +
    'Ronald Koeman|CB|90;Edgar Davids|MF|90;Patrick Kluivert|FW|90;Wesley Sneijder|MF|90;Jaap Stam|CB|90;Rob Rensenbrink|FW|90;' +
    'Ruud Krol|FB|90;Frank de Boer|CB|89;Marc Overmars|FW|89;Wim van Hanegem|MF|89;Faas Wilkes|FW|89;Johnny Rep|FW|88;' +
    'Abe Lenstra|FW|88;Phillip Cocu|MF|88;Rafael van der Vaart|MF|88;Ronald de Boer|MF|87;Arie Haan|MF|87;' +
    'Giovanni van Bronckhorst|FB|87;Mark van Bommel|MF|87;Dirk Kuyt|FW|87;Hans van Breukelen|GK|87;Wim Suurbier|FB|86',
  // Portugal
  154: 'Eusébio|FW|95;Luís Figo|MF|94;Rui Costa|MF|91;Deco|MF|90;Mário Coluna|MF|90;Paulo Futre|FW|89;Ricardo Carvalho|CB|89;' +
    'Pepe|CB|89;Vítor Baía|GK|88;João Vieira Pinto|FW|88;José Águas|FW|88;Fernando Gomes|FW|88;Fernando Couto|CB|87;' +
    'Fernando Chalana|MF|87;António Simões|FW|87;Paulo Sousa|MF|87;Ricardo Quaresma|FW|87;Nani|FW|87;Pauleta|FW|87;' +
    'Humberto Coelho|CB|87;Nuno Gomes|FW|86;Rui Jordão|FW|86;Maniche|MF|86;Ricardo Pereira|GK|86;Costinha|MF|85',
  // Uruguai
  195: 'Enzo Francescoli|MF|92;Juan Alberto Schiaffino|MF|92;Obdulio Varela|MF|91;Diego Forlán|FW|91;Alcides Ghiggia|FW|90;' +
    'Héctor Scarone|FW|90;José Nasazzi|CB|90;Ladislao Mazurkiewicz|GK|90;José Leandro Andrade|MF|90;Diego Godín|CB|89;' +
    'Fernando Morena|FW|89;Pedro Rocha|MF|89;Álvaro Recoba|MF|88;Rubén Sosa|FW|88;Pedro Cea|FW|88;Paolo Montero|CB|88;' +
    'Diego Lugano|CB|87;Rodolfo Rodríguez|GK|86;Pablo Bengoechea|MF|86;Daniel Fonseca|FW|86;Antonio Alzamendi|FW|86',
  // Colômbia
  46: 'Carlos Valderrama|MF|91;Faustino Asprilla|FW|89;René Higuita|GK|88;Freddy Rincón|MF|88;Iván Córdoba|CB|88;' +
    'Willington Ortiz|FW|88;Mario Yepes|CB|87;Andrés Escobar|CB|87;Óscar Córdoba|GK|87;Leonel Álvarez|MF|86;Arnoldo Iguarán|FW|86;' +
    'Juan Pablo Ángel|FW|86;Víctor Aristizábal|FW|86;Adolfo Valencia|FW|85;Iván Valenciano|FW|85',
  // Chile
  42: 'Elías Figueroa|CB|92;Iván Zamorano|FW|90;Marcelo Salas|FW|90;Carlos Caszely|FW|88;Leonel Sánchez|FW|88;Claudio Bravo|GK|88;' +
    'Sergio Livingstone|GK|87;Jorge Valdivia|MF|87;Matías Fernández|MF|86;Humberto Suazo|FW|86',
  // Paraguai
  150: 'José Luis Chilavert|GK|90;Arsenio Erico|FW|90;Carlos Gamarra|CB|89;Romerito|MF|89;Roque Santa Cruz|FW|87;' +
    'Salvador Cabañas|FW|87;Francisco Arce|FB|87;José Cardozo|FW|87;Celso Ayala|CB|86;Justo Villar|GK|86;Nelson Haedo Valdez|FW|85;' +
    'Denis Caniza|FB|85',
  // Equador
  60: 'Alberto Spencer|FW|90;Álex Aguinaga|MF|87;Antonio Valencia|FB|87;Agustín Delgado|FW|86;Iván Hurtado|CB|86;' +
    'Ulises de la Cruz|FB|85;Édison Méndez|MF|85',
  // Bélgica
  21: 'Eden Hazard|FW|92;Paul Van Himst|FW|91;Jan Ceulemans|MF|90;Enzo Scifo|MF|90;Jean-Marie Pfaff|GK|90;Michel Preud\'homme|GK|90;' +
    'Vincent Kompany|CB|90;Eric Gerets|FB|89;Wilfried Van Moer|MF|88;Marc Wilmots|MF|88;Raymond Braine|FW|88;Rik Coppens|FW|88;' +
    'Jan Vertonghen|CB|87;Franky Van der Elst|MF|86;Daniel Van Buyten|CB|86;Georges Grün|CB|86',
  // Turquia
  192: 'Hakan Şükür|FW|90;Lefter Küçükandonyadis|FW|89;Metin Oktay|FW|89;Rüştü Reçber|GK|88;Emre Belözoğlu|MF|87;' +
    'Tugay Kerimoğlu|MF|87;Nihat Kahveci|FW|87;Arda Turan|MF|87;Hami Mandıralı|FW|86;Bülent Korkmaz|CB|86;Alpay Özalan|CB|86;' +
    'Tuncay Şanlı|FW|86',
  // México
  131: 'Hugo Sánchez|FW|92;Rafael Márquez|CB|90;Cuauhtémoc Blanco|FW|89;Jorge Campos|GK|88;Luis Hernández|FW|87;Jared Borgetti|FW|87;' +
    'Antonio Carbajal|GK|87;Horacio Casarín|FW|87;Claudio Suárez|CB|86;Pável Pardo|MF|86;Tomás Boy|MF|86',
  // Noruega
  142: 'Ole Gunnar Solskjær|FW|88;John Arne Riise|FB|87;Tore André Flo|FW|87;Rune Bratseth|CB|87;Ronny Johnsen|CB|86;' +
    'Henning Berg|CB|86;John Carew|FW|86;Erik Thorstvedt|GK|86;Kjetil Rekdal|MF|86;Steffen Iversen|FW|85',
  // Japão
  107: 'Hidetoshi Nakata|MF|89;Kunishige Kamamoto|FW|89;Shunsuke Nakamura|MF|88;Shinji Ono|MF|87;Keisuke Honda|MF|87;' +
    'Yasuhiko Okudera|MF|86;Yasuhito Endō|MF|86;Yoshikatsu Kawaguchi|GK|85',
  // Escócia
  62: 'Kenny Dalglish|FW|93;Denis Law|FW|92;Jimmy Johnstone|FW|90;Billy Bremner|MF|90;Graeme Souness|MF|90;Jim Baxter|MF|89;' +
    'Alan Hansen|CB|89;Dave Mackay|MF|89;Danny McGrain|FB|88;Ally McCoist|FW|88;John Greig|CB|88;Gordon Strachan|MF|88;' +
    'Joe Jordan|FW|87;Paul McStay|MF|87;Jim Leighton|GK|86;Darren Fletcher|MF|86',
  // Grécia
  78: 'Vassilis Hatzipanagis|MF|88;Theodoros Zagorakis|MF|87;Mimis Domazos|MF|87;Nikos Anastopoulos|FW|86;Giorgos Karagounis|MF|86;' +
    'Antonios Nikopolidis|GK|86;Thomas Mavros|FW|86;Angelos Charisteas|FW|85;Traianos Dellas|CB|85',
  // Catar
  39: 'Mansour Muftah|FW|85;Sebastián Soria|FW|84;Khalfan Ibrahim|MF|84',
  // Arábia Saudita
  9: 'Majed Abdullah|FW|89;Sami Al-Jaber|FW|87;Mohamed Al-Deayea|GK|87;Saeed Al-Owairan|FW|87;Yasser Al-Qahtani|FW|86;' +
    'Nawaf Al-Temyat|MF|86;Mohammed Noor|MF|86;Fuad Anwar|MF|85;Saleh Al-Nu\'eimeh|CB|85',
  // Suíça
  180: 'Stéphane Chapuisat|FW|88;Alexander Frei|FW|87;Ciriaco Sforza|MF|86;Kubilay Türkyilmaz|FW|86;Stephan Lichtsteiner|FB|86;' +
    'Hakan Yakin|MF|86;Köbi Kuhn|MF|86;Pascal Zuberbühler|GK|85;Philippe Senderos|CB|84',
  // Dinamarca
  54: 'Michael Laudrup|MF|93;Peter Schmeichel|GK|93;Brian Laudrup|FW|90;Allan Simonsen|FW|90;Preben Elkjær|FW|89;Morten Olsen|CB|89;' +
    'Søren Lerby|MF|88;Jon Dahl Tomasson|FW|87;Jesper Olsen|MF|87;Frank Arnesen|MF|87;Daniel Agger|CB|86;Ebbe Sand|FW|86;' +
    'Thomas Helveg|FB|85;Henrik Larsen|MF|85',
  // Suécia
  179: 'Zlatan Ibrahimović|FW|94;Gunnar Nordahl|FW|92;Nils Liedholm|MF|92;Henrik Larsson|FW|91;Gunnar Gren|MF|90;Kurt Hamrin|FW|90;' +
    'Tomas Brolin|FW|88;Thomas Ravelli|GK|87;Glenn Hysén|CB|87;Freddie Ljungberg|MF|87;Olof Mellberg|CB|87;Martin Dahlin|FW|87;' +
    'Ralf Edström|FW|87;Patrik Andersson|CB|87;Kennet Andersson|FW|86;Björn Nordqvist|CB|86',
  // Irã
  98: 'Ali Daei|FW|89;Ali Karimi|MF|88;Mehdi Mahdavikia|FB|87;Khodadad Azizi|FW|86;Karim Bagheri|MF|86;Javad Nekounam|MF|86;' +
    'Ahmad Reza Abedzadeh|GK|85',
  // Coreia do Sul
  49: 'Cha Bum-kun|FW|91;Park Ji-sung|MF|89;Hong Myung-bo|CB|88;Ahn Jung-hwan|FW|86;Lee Young-pyo|FB|86;Lee Woon-jae|GK|86;' +
    'Hwang Sun-hong|FW|86;Ki Sung-yueng|MF|85',
  // Áustria
  15: 'Matthias Sindelar|FW|92;Ernst Ocwirk|MF|90;Herbert Prohaska|MF|89;Hans Krankl|FW|89;Andreas Herzog|MF|88;Toni Polster|FW|87;' +
    'Bruno Pezzey|CB|87;Walter Zeman|GK|87;Friedrich Koncilia|GK|85',
  // República Tcheca
  159: 'Pavel Nedvěd|MF|93;Josef Bican|FW|92;Petr Čech|GK|92;Josef Masopust|MF|91;Tomáš Rosický|MF|89;Antonín Panenka|MF|88;' +
    'Ivo Viktor|GK|88;Karel Poborský|MF|87;Jan Koller|FW|87;Milan Baroš|FW|87;Patrik Berger|MF|87;Vladimír Šmicer|MF|87;' +
    'Zdeněk Nehoda|FW|86;Marek Jankulovski|FB|86',
  // Croácia
  52: 'Davor Šuker|FW|91;Zvonimir Boban|MF|90;Robert Prosinečki|MF|89;Ivan Rakitić|MF|89;Alen Bokšić|FW|88;Mario Mandžukić|FW|88;' +
    'Ivica Olić|FW|87;Darijo Srna|FB|87;Slaven Bilić|CB|86;Dario Šimić|CB|86;Robert Jarni|FB|86;Aljoša Asanović|MF|86;' +
    'Stipe Pletikosa|GK|85;Dado Pršo|FW|85;Vedran Ćorluka|CB|85',
  // China
  43: 'Fan Zhiyi|CB|85;Hao Haidong|FW|85;Zheng Zhi|MF|85;Sun Jihai|FB|84;Li Tie|MF|84',
  // Polônia
  152: 'Zbigniew Boniek|FW|91;Kazimierz Deyna|MF|91;Grzegorz Lato|FW|90;Włodzimierz Lubański|FW|90;Jan Tomaszewski|GK|88;' +
    'Andrzej Szarmach|FW|88;Ernest Pohl|FW|88;Jerzy Dudek|GK|87;Władysław Żmuda|CB|87;Jakub Błaszczykowski|MF|86;' +
    'Łukasz Piszczek|FB|86;Jacek Krzynówek|MF|84',
  // Egito
  57: 'Mahmoud El Khatib|FW|89;Mohamed Aboutrika|MF|89;Hossam Hassan|FW|87;Ahmed Hassan|MF|86;Essam El Hadary|GK|86;' +
    'Mohamed Zidan|FW|85;Wael Gomaa|CB|85',
  // Romênia
  160: 'Gheorghe Hagi|MF|94;Gheorghe Popescu|CB|88;Dan Petrescu|FB|88;Adrian Mutu|FW|88;Cristian Chivu|CB|88;Nicolae Dobrin|MF|88;' +
    'Florin Răducioiu|FW|87;Marius Lăcătuș|FW|87;Ilie Dumitrescu|FW|87;Miodrag Belodedici|CB|87;Dudu Georgescu|FW|87;Bogdan Stelea|GK|85',
  // Ucrânia
  193: 'Andriy Shevchenko|FW|94;Oleh Blokhin|FW|92;Igor Belanov|FW|90;Serhiy Rebrov|FW|88;Anatoliy Tymoshchuk|MF|87;' +
    'Oleh Protasov|FW|87;Oleksandr Shovkovskyi|GK|86;Volodymyr Bezsonov|CB|86;Andriy Voronin|FW|85',
  // Sérvia
  171: 'Dragan Džajić|FW|91;Dejan Savićević|MF|91;Dragan Stojković|MF|91;Nemanja Vidić|CB|90;Siniša Mihajlović|CB|89;' +
    'Predrag Mijatović|FW|89;Rajko Mitić|MF|89;Branislav Ivanović|FB|88;Dejan Stanković|MF|88;Dragoslav Šekularac|MF|88;' +
    'Vladimir Jugović|MF|87;Savo Milošević|FW|87;Vujadin Boškov|MF|86',
  // Israel
  103: 'Yossi Benayoun|MF|87;Mordechai Spiegler|FW|86;Eli Ohana|FW|86;Haim Revivo|MF|85;Avi Cohen|CB|84',
  // Austrália
  14: 'Tim Cahill|MF|87;Harry Kewell|FW|87;Mark Viduka|FW|87;Mark Schwarzer|GK|87;Lucas Neill|CB|85;Mark Bresciano|MF|85',
  // EUA
  68: 'Landon Donovan|FW|88;Clint Dempsey|FW|87;Tim Howard|GK|87;Brad Friedel|GK|87;Claudio Reyna|MF|86;Brian McBride|FW|85;' +
    'Eric Wynalda|FW|85;Michael Bradley|MF|85',
  // Bulgária
  31: 'Hristo Stoichkov|FW|93;Dimitar Berbatov|FW|89;Georgi Asparuhov|FW|89;Krasimir Balakov|MF|88;Yordan Letchkov|MF|87;' +
    'Trifon Ivanov|CB|87;Lyuboslav Penev|FW|86;Emil Kostadinov|FW|86;Borislav Mihaylov|GK|86',
  // Hungria
  88: 'Ferenc Puskás|FW|96;Sándor Kocsis|FW|93;Flórián Albert|FW|92;Nándor Hidegkuti|FW|91;József Bozsik|MF|91;Gyula Grosics|GK|90;' +
    'Zoltán Czibor|FW|90;Lajos Détári|MF|87;Tibor Nyilasi|MF|87',
  // Marrocos
  129: 'Larbi Benbarek|MF|89;Mustapha Hadji|MF|87;Noureddine Naybet|CB|87;Badou Zaki|GK|87;Mohamed Timoumi|MF|87;' +
    'Aziz Bouderbala|MF|86;Youssef Chippo|MF|84;Marouane Chamakh|FW|84',
  // África do Sul
  1: 'Lucas Radebe|CB|87;Benni McCarthy|FW|86;Doctor Khumalo|MF|85;Shaun Bartlett|FW|84',
  // Tunísia
  190: 'Tarak Dhiab|MF|87;Radhi Jaïdi|CB|84;Zoubeir Baya|MF|84;Chokri El Ouaer|GK|84',
  // Emirados Árabes
  59: 'Adnan Al-Talyani|FW|86;Omar Abdulrahman|MF|86',
  // Nova Zelândia
  143: 'Wynton Rufer|FW|86;Ryan Nelsen|CB|85',
  // Uzbequistão
  196: 'Server Djeparov|MF|85;Maksim Shatskikh|FW|85',
};
