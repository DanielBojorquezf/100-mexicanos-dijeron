const { useState, useEffect, useRef } = React;

// Variable global para almacenar los datos del juego
let gameData = [];

// Componente de configuración de equipos
function TeamSetupScreen({ onSave, defaultTeam1, defaultTeam2, onCancel }) {
    const [team1, setTeam1] = useState(defaultTeam1);
    const [team2, setTeam2] = useState(defaultTeam2);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (team1.trim() && team2.trim()) {
            onSave(team1.trim(), team2.trim());
        }
    };

    return (
        <div style={setupStyles.container}>
            <div style={setupStyles.box}>
                <h1 style={setupStyles.title}>Configurar Equipos</h1>
                <form onSubmit={handleSubmit} style={setupStyles.form}>
                    <div style={setupStyles.inputGroup}>
                        <label style={setupStyles.label}>Nombre del Equipo 1 (Rojo):</label>
                        <input
                            type="text"
                            value={team1}
                            onChange={(e) => setTeam1(e.target.value)}
                            style={setupStyles.input}
                            placeholder="Equipo Rojo"
                            autoFocus
                        />
                    </div>
                    <div style={setupStyles.inputGroup}>
                        <label style={setupStyles.label}>Nombre del Equipo 2 (Azul):</label>
                        <input
                            type="text"
                            value={team2}
                            onChange={(e) => setTeam2(e.target.value)}
                            style={setupStyles.input}
                            placeholder="Equipo Azul"
                        />
                    </div>
                    <div style={setupStyles.buttonGroup}>
                        {onCancel && (
                            <button 
                                type="button" 
                                onClick={onCancel}
                                style={{...setupStyles.button, ...setupStyles.cancelButton}}
                            >
                                Cancelar
                            </button>
                        )}
                        <button type="submit" style={setupStyles.button}>
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const setupStyles = {
    container: {
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #1e3c72 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    box: {
        background: 'linear-gradient(135deg, #ff8c42 0%, #ffb366 100%)',
        padding: '50px',
        borderRadius: '30px',
        border: '10px solid #ffd700',
        boxShadow: '0 0 50px rgba(255, 215, 0, 0.8)',
        minWidth: '500px',
    },
    title: {
        fontSize: '42px',
        fontWeight: 'bold',
        color: 'white',
        textShadow: '3px 3px 6px rgba(0,0,0,0.8)',
        marginBottom: '30px',
        textAlign: 'center',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '25px',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    label: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: 'white',
        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
    },
    input: {
        fontSize: '28px',
        padding: '15px 20px',
        borderRadius: '15px',
        border: '4px solid #ffd700',
        background: 'white',
        color: '#333',
        fontWeight: 'bold',
        outline: 'none',
    },
    buttonGroup: {
        display: 'flex',
        gap: '15px',
        justifyContent: 'center',
        marginTop: '10px',
    },
    button: {
        fontSize: '28px',
        fontWeight: 'bold',
        padding: '20px 40px',
        borderRadius: '15px',
        border: '5px solid white',
        background: 'linear-gradient(180deg, #ff6b35 0%, #ff8c42 100%)',
        color: 'white',
        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
        cursor: 'pointer',
        transition: 'transform 0.2s',
    },
    cancelButton: {
        background: 'linear-gradient(180deg, #666 0%, #888 100%)',
    },
};

function Game() {
    // Estado para cargar los datos del juego
    const [dataLoaded, setDataLoaded] = useState(false);
    
    // Cargar nombres de equipos desde localStorage o usar valores por defecto
    const [team1Name, setTeam1Name] = useState(() => {
        const saved = localStorage.getItem('team1Name');
        return saved || 'Equipo Rojo';
    });
    const [team2Name, setTeam2Name] = useState(() => {
        const saved = localStorage.getItem('team2Name');
        return saved || 'Equipo Azul';
    });
    const [showTeamSetup, setShowTeamSetup] = useState(() => {
        return !localStorage.getItem('team1Name') && !localStorage.getItem('team2Name');
    });

    const [currentRound, setCurrentRound] = useState(0);
    const [revealedAnswers, setRevealedAnswers] = useState([]);
    const [strikes, setStrikes] = useState(0);
    const [team1Score, setTeam1Score] = useState(0);
    const [team2Score, setTeam2Score] = useState(0);
    const [roundPoints, setRoundPoints] = useState(0);
    const [currentTeam, setCurrentTeam] = useState(1);
    const [guessingTeam, setGuessingTeam] = useState(1); // Equipo que está adivinando
    const [isStealMode, setIsStealMode] = useState(false);
    const [animatingStrike, setAnimatingStrike] = useState(false);
    const [animatingReveal, setAnimatingReveal] = useState(null);
    const [typingTexts, setTypingTexts] = useState({});

    // Referencias para audio
    const audioRefs = useRef({
        intro: null,
        correct: null,
        wrong: null,
        ambiguous: null,
        win: null,
        laugh: null
    });

    // Referencias para intervalos de typing
    const typingIntervals = useRef({});

    // Estado para almacenar los datos del juego
    const [gameDataState, setGameDataState] = useState([]);

    // Cargar datos del juego desde JSON
    useEffect(() => {
        fetch('./questions.json')
            .then(response => response.json())
            .then(data => {
                gameData = data;
                setGameDataState(data);
                setDataLoaded(true);
            })
            .catch(error => {
                console.error('Error cargando las preguntas:', error);
                // Datos por defecto en caso de error
                gameData = [];
                setGameDataState([]);
                setDataLoaded(true);
            });
    }, []);

    const roundData = gameDataState[currentRound] || gameData[currentRound];

    // Guardar nombres en localStorage cuando cambien
    const handleSaveTeamNames = (name1, name2) => {
        setTeam1Name(name1);
        setTeam2Name(name2);
        localStorage.setItem('team1Name', name1);
        localStorage.setItem('team2Name', name2);
        setShowTeamSetup(false);
    };

    // Inicializar audios
    useEffect(() => {
        audioRefs.current.intro = new Audio('./sounds/intro.mp3');
        audioRefs.current.correct = new Audio('./sounds/correct.mp3');
        audioRefs.current.wrong = new Audio('./sounds/wrong.mp3');
        audioRefs.current.ambiguous = new Audio('./sounds/ambiguous.mp3');
        audioRefs.current.win = new Audio('./sounds/win.mp3');
        audioRefs.current.laugh = new Audio('./sounds/laugh.mp3');
        
        // Precargar los audios
        Object.values(audioRefs.current).forEach(audio => {
            if (audio) audio.load();
        });

        // Limpiar intervalos al desmontar
        return () => {
            Object.values(typingIntervals.current).forEach(interval => {
                clearInterval(interval);
            });
            typingIntervals.current = {};
        };
    }, []);

    // Controles de teclado
    useEffect(() => {
        if (!dataLoaded) return; // No agregar listeners hasta que los datos estén cargados
        
        const handleKeyPress = (e) => {
            const key = e.key.toLowerCase();
            
            // Revelar respuestas (1-5)
            if (['1', '2', '3', '4', '5'].includes(key)) {
                const index = parseInt(key) - 1;
                revealAnswer(index);
            }
            
            // Strike (X)
            if (key === 'x') {
                addStrike();
            }
            
            // Sonido de inicio (Espacio)
            if (key === ' ') {
                e.preventDefault();
                playSound('intro');
            }
            
            // Siguiente ronda (N)
            if (key === 'n') {
                nextRound();
            }
            
            // Reiniciar juego (R)
            if (key === 'r') {
                resetGame();
            }
            
            // Quitar strike (Z)
            if (key === 'z') {
                removeStrike();
            }
            
            // Cambiar equipo manual (C)
            if (key === 'c') {
                switchTeam();
            }
            
            // Cambiar equipo que está adivinando (Tab)
            if (key === 'tab') {
                e.preventDefault();
                setGuessingTeam(prev => {
                    const newTeam = prev === 1 ? 2 : 1;
                    setCurrentTeam(newTeam);
                    return newTeam;
                });
            }
            
            // Dar puntos al equipo 1 (Q)
            if (key === 'q') {
                awardPointsToTeam(1);
            }
            
            // Dar puntos al equipo 2 (W)
            if (key === 'w') {
                awardPointsToTeam(2);
            }
            
            // Sonido ambiguo (A)
            if (key === 'a') {
                playSound('ambiguous');
            }
            
            // Sonido de ganar (V)
            if (key === 'v') {
                playSound('win');
            }
            
            // Sonido de risa (L)
            if (key === 'l') {
                playSound('laugh');
            }
            
            // Editar nombres de equipos (E)
            if (key === 'e') {
                setShowTeamSetup(true);
            }
            
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [dataLoaded, currentRound]);

    const playSound = (type) => {
        console.log(`Reproduciendo sonido: ${type}`);
        if (audioRefs.current[type]) {
            audioRefs.current[type].currentTime = 0; // Reiniciar si ya está sonando
            audioRefs.current[type].play().catch(err => {
                console.log('Error reproduciendo audio:', err);
            });
        }
    };

    const revealAnswer = (index) => {
        const currentRoundData = gameDataState[currentRound] || gameData[currentRound];
        if (!currentRoundData || !currentRoundData.answers || revealedAnswers.includes(index)) return;
        if (index < 0 || index >= currentRoundData.answers.length) return;
        
        setRevealedAnswers(prev => {
            if (prev.includes(index)) return prev;
            return [...prev, index];
        });
        
        const points = currentRoundData.answers[index].points * currentRoundData.multiplier;
        setRoundPoints(prev => prev + points);
        setAnimatingReveal(index);
        playSound('correct');
        
        // Limpiar intervalo anterior si existe
        if (typingIntervals.current[index]) {
            clearInterval(typingIntervals.current[index]);
        }
        
        // Iniciar efecto de typing
        const answerText = currentRoundData.answers[index].text;
        setTypingTexts(prev => ({ ...prev, [index]: '' }));
        
        // Escribir letra por letra
        let currentIndex = 0;
        typingIntervals.current[index] = setInterval(() => {
            if (currentIndex < answerText.length) {
                setTypingTexts(prev => ({
                    ...prev,
                    [index]: answerText.substring(0, currentIndex + 1)
                }));
                currentIndex++;
            } else {
                clearInterval(typingIntervals.current[index]);
                delete typingIntervals.current[index];
            }
        }, 50); // Velocidad de escritura: 50ms por letra
        
        setTimeout(() => setAnimatingReveal(null), 500);
    };

    const addStrike = () => {
        setStrikes(prev => {
            if (prev < 3) {
                const newStrikes = prev + 1;
                setAnimatingStrike(true);
                playSound('wrong');
                
                setTimeout(() => setAnimatingStrike(false), 500);
                
                if (newStrikes === 3) {
                    setTimeout(() => {
                        setIsStealMode(prevMode => {
                            if (!prevMode) {
                                setIsStealMode(true);
                                setGuessingTeam(prevTeam => {
                                    const stealingTeam = prevTeam === 1 ? 2 : 1;
                                    setCurrentTeam(stealingTeam);
                                    return prevTeam;
                                });
                            }
                            return true;
                        });
                    }, 1000);
                }
                return newStrikes;
            }
            return prev;
        });
    };

    const removeStrike = () => {
        setStrikes(prev => prev > 0 ? prev - 1 : prev);
    };

    const switchTeam = () => {
        setCurrentTeam(prev => prev === 1 ? 2 : 1);
    };

    const awardPointsToTeam = (team) => {
        setRoundPoints(currentPoints => {
            if (team === 1) {
                setTeam1Score(prev => prev + currentPoints);
            } else {
                setTeam2Score(prev => prev + currentPoints);
            }
            playSound('win');
            return currentPoints;
        });
        // No reiniciar automáticamente, esperar a siguiente ronda
    };

    const nextRound = () => {
        const dataLength = gameDataState.length || gameData.length;
        if (currentRound < dataLength - 1) {
            // Limpiar todos los intervalos de typing
            Object.values(typingIntervals.current).forEach(interval => {
                clearInterval(interval);
            });
            typingIntervals.current = {};
            
            setCurrentRound(prev => prev + 1);
            setRevealedAnswers([]);
            setStrikes(0);
            setRoundPoints(0);
            setIsStealMode(false);
            setTypingTexts({});
            setGuessingTeam(1);
            setCurrentTeam(1);
        }
    };

    const resetGame = () => {
        // Limpiar todos los intervalos de typing
        Object.values(typingIntervals.current).forEach(interval => {
            clearInterval(interval);
        });
        typingIntervals.current = {};
        
        setCurrentRound(0);
        setRevealedAnswers([]);
        setStrikes(0);
        setTeam1Score(0);
        setTeam2Score(0);
        setRoundPoints(0);
        setCurrentTeam(1);
        setGuessingTeam(1);
        setIsStealMode(false);
        setTypingTexts({});
    };

    // Mostrar mensaje de carga mientras se cargan los datos
    if (!dataLoaded) {
        return (
            <div style={styles.container}>
                <div style={{...styles.title, marginTop: '50vh', transform: 'translateY(-50%)'}}>
                    Cargando preguntas...
                </div>
            </div>
        );
    }

    if (!roundData) return null;

    // Pantalla de configuración de equipos
    if (showTeamSetup) {
        return <TeamSetupScreen onSave={handleSaveTeamNames} defaultTeam1={team1Name} defaultTeam2={team2Name} />;
    }

    return (
        <div style={styles.container}>
            {/* Panel superior con título y puntos de ronda */}
            <div style={styles.header}>
                <div style={styles.titleContainer}>
                    <div style={styles.christmasTitle}>🎄 ¡Feliz Navidad! 🎄</div>
                    <div style={styles.title}>
                        Ronda {roundData.round}
                        {roundData.multiplier > 1 && (
                            <span style={styles.multiplierInline}> (x{roundData.multiplier})</span>
                        )}
                    </div>
                </div>
                <div style={styles.roundPointsContainer}>
                    <div style={styles.roundPoints}>{roundPoints}</div>
                </div>
            </div>

            {/* Contenedor principal */}
            <div style={styles.mainContent}>
                {/* Equipo Rojo */}
                <div style={styles.teamPanel}>
                    <div style={{...styles.teamLabelRed, ...(guessingTeam === 1 && !isStealMode ? styles.activeTeamRed : {})}}>
                        {team1Name}
                    </div>
                    <div style={styles.teamScore}>{team1Score}</div>
                    {isStealMode && currentTeam === 1 && (
                        <div style={styles.stealIndicator}>¡ROBO!</div>
                    )}
                </div>

                {/* Tablero central */}
                <div style={styles.boardContainer}>
                    {/* Decoraciones navideñas en las esquinas */}
                    <div style={{...styles.cornerDecoration, top: '10px', left: '10px'}}>🎁</div>
                    <div style={{...styles.cornerDecoration, top: '10px', right: '10px'}}>🎁</div>
                    <div style={{...styles.cornerDecoration, bottom: '10px', left: '10px'}}>🎁</div>
                    <div style={{...styles.cornerDecoration, bottom: '10px', right: '10px'}}>🎁</div>
                    
                    {/* Indicador de ronda */}
                    <div style={styles.roundIndicator}>
                        Ronda {roundData.round}
                        {roundData.multiplier > 1 && (
                            <span style={styles.multiplier}> x{roundData.multiplier}</span>
                        )}
                    </div>

                    {/* Respuestas */}
                    <div style={styles.answersContainer}>
                        {roundData.answers.map((answer, index) => (
                            <div 
                                key={index} 
                                style={{
                                    ...styles.answerRow,
                                    ...(animatingReveal === index ? styles.answerRevealing : {})
                                }}
                            >
                                {revealedAnswers.includes(index) ? (
                                    <div style={styles.answerContent}>
                                        <span style={styles.answerNumber}>{index + 1}-</span>
                                        <span style={styles.answerText}>
                                            {typingTexts[index] !== undefined ? typingTexts[index] : answer.text}
                                            {typingTexts[index] !== undefined && typingTexts[index].length < answer.text.length && (
                                                <span style={styles.cursor}>|</span>
                                            )}
                                        </span>
                                        <span style={styles.answerDots}>................................</span>
                                        <span style={styles.answerPoints}>{answer.points}</span>
                                    </div>
                                ) : (
                                    <div style={styles.answerContent}>
                                        <span style={styles.answerNumber}>{index + 1}-</span>
                                        <span style={styles.answerDots}>................................</span>
                                        <span style={styles.answerPoints}>0</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Strikes */}
                    <div style={styles.strikesContainer}>
                        {[0, 1, 2].map((index) => (
                            <div 
                                key={index} 
                                style={{
                                    ...styles.strike,
                                    ...(index < strikes ? styles.strikeActive : {}),
                                    ...(animatingStrike && index === strikes - 1 ? styles.strikeAnimating : {})
                                }}
                            >
                                {index < strikes ? 'X' : ''}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Equipo Azul */}
                <div style={styles.teamPanel}>
                    <div style={{...styles.teamLabelBlue, ...(guessingTeam === 2 && !isStealMode ? styles.activeTeamBlue : {})}}>
                        {team2Name}
                    </div>
                    <div style={styles.teamScore}>{team2Score}</div>
                    {isStealMode && currentTeam === 2 && (
                        <div style={styles.stealIndicator}>¡ROBO!</div>
                    )}
                </div>
            </div>

        </div>
    );
}

// Estilos
const styles = {
    container: {
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #1e3c72 100%)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
    },
    header: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px',
    },
    titleContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: '20px',
    },
    christmasTitle: {
        fontSize: '36px',
        fontWeight: 'bold',
        color: '#ffd700',
        textShadow: '0 0 20px #ffd700, 0 0 40px #ffd700, 3px 3px 6px rgba(0,0,0,0.8)',
        marginBottom: '10px',
        animation: 'sparkle 2s ease-in-out infinite',
    },
    title: {
        fontSize: '48px',
        fontWeight: 'bold',
        color: 'white',
        textShadow: '4px 4px 8px rgba(0,0,0,0.5)',
        background: 'linear-gradient(180deg, #ff6b35 0%, #ff8c42 100%)',
        padding: '15px 60px',
        borderRadius: '50px',
        border: '5px solid white',
    },
    multiplierInline: {
        color: '#ffff00',
        textShadow: '0 0 10px #ffff00, 0 0 20px #ffff00',
    },
    roundPointsContainer: {
        background: '#000000',
        padding: '20px 50px',
        borderRadius: '15px',
        border: '5px solid #333',
        boxShadow: '0 8px 16px rgba(0,0,0,0.6)',
    },
    roundPoints: {
        fontSize: '72px',
        fontWeight: 'bold',
        fontFamily: '"Courier New", monospace',
        color: '#00FF00',
        textShadow: '0 0 20px #00FF00, 0 0 40px #00FF00',
        letterSpacing: '8px',
    },
    mainContent: {
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'flex-start',
        flex: 1,
        padding: '0 50px',
        marginTop: '20px',
    },
    teamPanel: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
    },
    teamLabelRed: {
        fontSize: '42px',
        fontWeight: 'bold',
        color: '#ff0000',
        textShadow: '3px 3px 6px rgba(0,0,0,0.8)',
        padding: '15px 40px',
        background: 'rgba(255, 255, 255, 0.2)',
        borderRadius: '20px',
        transition: 'all 0.3s ease',
    },
    teamLabelBlue: {
        fontSize: '42px',
        fontWeight: 'bold',
        color: '#0066ff',
        textShadow: '3px 3px 6px rgba(0,0,0,0.8)',
        padding: '15px 40px',
        background: 'rgba(255, 255, 255, 0.2)',
        borderRadius: '20px',
        transition: 'all 0.3s ease',
    },
    activeTeamRed: {
        background: 'rgba(255, 0, 0, 0.3)',
        transform: 'scale(1.1)',
        animation: 'pulse 1s infinite',
    },
    activeTeamBlue: {
        background: 'rgba(0, 102, 255, 0.3)',
        transform: 'scale(1.1)',
        animation: 'pulse 1s infinite',
    },
    teamScore: {
        fontSize: '96px',
        fontWeight: 'bold',
        fontFamily: '"Courier New", monospace',
        color: '#00FF00',
        textShadow: '0 0 20px #00FF00, 0 0 40px #00FF00',
        background: '#000000',
        padding: '30px 60px',
        borderRadius: '15px',
        border: '5px solid #333',
        width: '300px',
        minWidth: '300px',
        textAlign: 'center',
        letterSpacing: '8px',
    },
    stealIndicator: {
        fontSize: '32px',
        fontWeight: 'bold',
        color: '#ff0000',
        background: '#ffff00',
        padding: '10px 20px',
        borderRadius: '10px',
        animation: 'blink 0.5s infinite',
        border: '3px solid #ff0000',
    },
    boardContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #ff8c42 0%, #ffb366 50%, #ff8c42 100%)',
        borderRadius: '40px',
        padding: '40px',
        border: '15px solid #ffd700',
        boxShadow: '0 0 30px rgba(255, 215, 0, 0.6), 0 10px 40px rgba(0,0,0,0.5), inset 0 0 50px rgba(255, 255, 255, 0.3)',
        position: 'relative',
        width: '900px',
        minWidth: '900px',
    },
    cornerDecoration: {
        position: 'absolute',
        fontSize: '40px',
        animation: 'bounce 2s ease-in-out infinite',
        zIndex: 1,
    },
    questionBox: {
        fontSize: '28px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        background: 'rgba(139, 69, 19, 0.8)',
        padding: '20px 30px',
        borderRadius: '20px',
        marginBottom: '20px',
        border: '4px solid #ffd700',
        maxWidth: '600px',
        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
    },
    roundIndicator: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: 'white',
        marginBottom: '15px',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
    },
    multiplier: {
        color: '#ffff00',
        fontSize: '32px',
    },
    answersContainer: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    answerRow: {
        display: 'flex',
        alignItems: 'center',
        background: '#000000',
        borderRadius: '15px',
        border: '4px solid #333',
        padding: '12px 25px',
        minHeight: '65px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.6)',
        transition: 'all 0.3s ease',
    },
    answerRevealing: {
        animation: 'reveal 0.5s ease',
    },
    answerContent: {
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        fontFamily: 'Arial, sans-serif',
    },
    answerNumber: {
        fontSize: '34px',
        fontWeight: 'bold',
        color: '#00FF00',
        textShadow: '0 0 10px #00FF00, 0 0 20px #00FF00',
        marginRight: '8px',
    },
    answerText: {
        fontSize: '32px',
        fontWeight: 'bold',
        color: '#00FF00',
        textShadow: '0 0 10px #00FF00, 0 0 20px #00FF00',
        textTransform: 'capitalize',
    },
    cursor: {
        display: 'inline-block',
        marginLeft: '2px',
        animation: 'blinkCursor 1s infinite',
        color: '#00FF00',
        textShadow: '0 0 10px #00FF00, 0 0 20px #00FF00',
    },
    answerDots: {
        flex: 1,
        fontSize: '28px',
        color: '#00FF00',
        textShadow: '0 0 10px #00FF00',
        overflow: 'hidden',
        textAlign: 'center',
        letterSpacing: '3px',
    },
    answerPoints: {
        fontSize: '34px',
        fontWeight: 'bold',
        color: '#00FF00',
        textShadow: '0 0 10px #00FF00, 0 0 20px #00FF00',
        minWidth: '60px',
        textAlign: 'right',
    },
    strikesContainer: {
        display: 'flex',
        gap: '20px',
        marginTop: '30px',
        justifyContent: 'center',
    },
    strike: {
        width: '80px',
        height: '80px',
        borderRadius: '10px',
        border: '5px solid white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '56px',
        fontWeight: 'bold',
        background: 'rgba(139, 69, 19, 0.5)',
        color: 'transparent',
        transition: 'all 0.3s ease',
    },
    strikeActive: {
        background: '#ff0000',
        color: 'white',
        textShadow: '3px 3px 6px rgba(0,0,0,0.8)',
    },
    strikeAnimating: {
        animation: 'strikeShake 0.5s ease',
    },
};

// Agregar animaciones CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes pulse {
        0%, 100% { transform: scale(1.1); }
        50% { transform: scale(1.15); }
    }
    
    @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
    
    @keyframes reveal {
        0% { 
            transform: scale(0.8); 
            opacity: 0;
            box-shadow: 0 0 0 rgba(0, 255, 0, 0);
        }
        50% { 
            transform: scale(1.05);
            box-shadow: 0 0 30px rgba(0, 255, 0, 0.8), 0 0 60px rgba(0, 255, 0, 0.4);
        }
        100% { 
            transform: scale(1); 
            opacity: 1;
            box-shadow: 0 4px 8px rgba(0,0,0,0.6);
        }
    }
    
    @keyframes strikeShake {
        0%, 100% { transform: rotate(0deg); }
        25% { transform: rotate(-10deg); }
        75% { transform: rotate(10deg); }
    }
    
    @keyframes fadeInOut {
        0%, 100% { opacity: 0.7; }
        50% { opacity: 1; }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes blinkCursor {
        0%, 50% { opacity: 1; }
        51%, 100% { opacity: 0; }
    }
    
    @keyframes sparkle {
        0%, 100% { 
            transform: scale(1);
            filter: brightness(1);
        }
        50% { 
            transform: scale(1.05);
            filter: brightness(1.3);
        }
    }
    
    @keyframes bounce {
        0%, 100% { 
            transform: translateY(0) rotate(0deg);
        }
        50% { 
            transform: translateY(-10px) rotate(10deg);
        }
    }
`;
document.head.appendChild(styleSheet);

// Renderizar la aplicación
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Game />);

