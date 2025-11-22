import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text, Environment, Sparkles, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

export function LotteryScene() {
    return (
        <div className="absolute inset-0 -z-10 h-full w-full">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background z-10" />
            <Canvas>
                <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} color="#00ff88" />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00ccff" />

                {/* Environment for realistic reflections */}
                <Environment preset="city" />

                {/* Floating Lottery Balls */}
                <group position={[0, 0, 0]}>
                    <LotteryBall position={[-1.5, 1, 0]} number="7" color="#FFD700" speed={1.2} /> {/* Gold */}
                    <LotteryBall position={[1.5, -0.5, 1]} number="77" color="#C0C0C0" speed={1.5} /> {/* Silver */}
                    <LotteryBall position={[0, -1.5, -1]} number="WIN" color="#CD7F32" speed={1} /> {/* Bronze */}
                    <LotteryBall position={[2, 2, -2]} number="$" color="#00ff88" speed={0.8} />
                    <LotteryBall position={[-2, -2, -2]} number="NOVA" color="#00ccff" speed={1.1} />
                </group>

                {/* Floating Tickets */}
                <group>
                    <GoldenTicket position={[-3, 0, 2]} rotation={[0.5, 0.5, 0]} />
                    <GoldenTicket position={[3, 1, -1]} rotation={[-0.5, -0.5, 0]} />
                </group>

                <Sparkles count={100} scale={10} size={4} speed={0.4} opacity={0.5} color="#00ff88" />
            </Canvas>
        </div>
    );
}

function LotteryBall({ position, number, color, speed }: { position: [number, number, number], number: string, color: string, speed: number }) {
    const mesh = useRef<THREE.Group>(null);

    // Random rotation axis
    const rotationAxis = useMemo(() => new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize(), []);

    useFrame((_, delta) => {
        if (mesh.current) {
            mesh.current.rotateOnAxis(rotationAxis, delta * speed);
        }
    });

    return (
        <Float speed={speed} rotationIntensity={0.5} floatIntensity={0.5}>
            <group ref={mesh} position={position}>
                {/* Ball Body */}
                <mesh castShadow receiveShadow>
                    <sphereGeometry args={[0.8, 32, 32]} />
                    <meshPhysicalMaterial
                        color={color}
                        metalness={0.9}
                        roughness={0.1}
                        clearcoat={1}
                        clearcoatRoughness={0.1}
                    />
                </mesh>

                {/* Number on the ball (Front) */}
                <Text
                    position={[0, 0, 0.82]}
                    fontSize={0.6}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/Inter-Bold.ttf" // Fallback to default if not found, usually works without font prop in drei if online, but let's try default
                >
                    {number}
                </Text>

                {/* Number on the ball (Back) */}
                <Text
                    position={[0, 0, -0.82]}
                    rotation={[0, Math.PI, 0]}
                    fontSize={0.6}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    {number}
                </Text>
            </group>
        </Float>
    );
}

function GoldenTicket({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
    const mesh = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (mesh.current) {
            mesh.current.rotation.y += 0.005;
            mesh.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
        }
    });

    return (
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
            <group ref={mesh} position={position} rotation={rotation as any}>
                {/* Ticket Body */}
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[2, 1, 0.05]} />
                    <meshPhysicalMaterial
                        color="#FFD700"
                        metalness={1}
                        roughness={0.2}
                        iridescence={1}
                        iridescenceIOR={1.5}
                    />
                </mesh>

                {/* Ticket Border/Detail */}
                <mesh position={[0, 0, 0.03]}>
                    <planeGeometry args={[1.8, 0.8]} />
                    <meshStandardMaterial color="#000" metalness={0.5} roughness={0.8} />
                </mesh>

                {/* Ticket Text */}
                <Text
                    position={[0, 0, 0.04]}
                    fontSize={0.3}
                    color="#FFD700"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/Inter-Bold.ttf"
                >
                    NOVA TICKET
                </Text>

                <Text
                    position={[0, -0.25, 0.04]}
                    fontSize={0.15}
                    color="#FFF"
                    anchorX="center"
                    anchorY="middle"
                >
                    ADMIT ONE
                </Text>
            </group>
        </Float>
    );
}
